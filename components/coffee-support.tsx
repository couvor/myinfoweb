"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import { coffeeLimits, coffeeTiers } from "@/data/coffee";

// 「请工程师喝杯咖啡」入口与支付弹窗。
//
// 支付服务独立部署在 https://pay.mingyanginfo.com，接口约定：
//   POST {API_BASE}/api/coffee/orders
//        请求 { amount: number(元, 最多两位小数), nickname, message, isPublic,
//               channel: "pc" | "wap", returnPath: string, turnstileToken: string }
//        返回 { out_trade_no, pay_url, channel, expires_at(ISO), amount }
//   GET  {API_BASE}/api/coffee/orders/{out_trade_no}
//        返回 { status: "pending" | "paid" | "closed", amount, expires_at(ISO), paid_at? }
//
// 支付方式：电脑访问走电脑网站支付（alipay.trade.page.pay），手机访问走手机网站支付
// （alipay.trade.wap.pay），浏览器跳到支付宝收银台，完成后由 return_url 带回
// ?coffee_return=1&out_trade_no=...，本组件再向支付服务确认订单状态（以支付宝异步通知为准）。
//
// 人机验证：点击「去支付」后在表单内展开 Cloudflare Turnstile 验证（复用联系表单同一个
// widget，action 区分用途），验证通过自动继续下单；token 随下单请求提交，由支付服务端校验；
// 演示模式下不展示验证组件。
// 构建时未配置 NEXT_PUBLIC_COFFEE_API 则进入演示模式：不跳转支付宝、不真实扣款，
// 方便预览与本地开发；后端上线后在构建环境里配置该变量即切换为真实支付。
const API_BASE = (process.env.NEXT_PUBLIC_COFFEE_API ?? "").replace(/\/+$/, "");
const DEMO = API_BASE === "";
// 与联系表单共用的 Cloudflare Turnstile site key；widget 域名为 mingyanginfo.com / www / workers.dev
const TURNSTILE_SITE_KEY = "0x4AAAAAAFOx-yRO2d8yNr05";
const TURNSTILE_ACTION = "coffee_order";
const CAPTCHA_REQUIRED = !DEMO;

type CoffeeTurnstileOptions = {
  sitekey: string;
  action?: string;
  theme?: "auto" | "light" | "dark";
  size?: "normal" | "compact" | "flexible";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "timeout-callback"?: () => void;
  "error-callback"?: () => void;
};

type CoffeeTurnstileApi = {
  render: (container: HTMLElement, options: CoffeeTurnstileOptions) => string | undefined;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
};

// 联系表单已在全局声明了 window.turnstile，这里按结构单独取用，避免两处类型声明冲突
function getTurnstile(): CoffeeTurnstileApi | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { turnstile?: CoffeeTurnstileApi }).turnstile;
}

const TURNSTILE_SCRIPT_ID = "coffee-turnstile-script";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TURNSTILE_TIMEOUT_MS = 10000;
let turnstilePromise: Promise<CoffeeTurnstileApi> | null = null;

// 按需加载 Turnstile 脚本（显式渲染模式，弹窗打开并点击支付后才加载，不拖慢首屏）
function loadTurnstile(): Promise<CoffeeTurnstileApi> {
  const ready = getTurnstile();
  if (ready) return Promise.resolve(ready);
  if (typeof window === "undefined") return Promise.reject(new Error("turnstile_no_window"));
  if (!turnstilePromise) {
    turnstilePromise = new Promise<CoffeeTurnstileApi>((resolve, reject) => {
      let settled = false;
      let timer: number | undefined;
      let poll: number | undefined;

      const cleanup = () => {
        if (timer !== undefined) window.clearTimeout(timer);
        if (poll !== undefined) window.clearInterval(poll);
      };

      const fail = (err: Error, brokenScript?: HTMLScriptElement | null) => {
        if (settled) return;
        settled = true;
        cleanup();
        turnstilePromise = null;
        if (brokenScript && brokenScript.id === TURNSTILE_SCRIPT_ID) {
          brokenScript.remove();
        }
        reject(err);
      };

      const succeed = (api: CoffeeTurnstileApi) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(api);
      };

      const checkReady = () => {
        const api = getTurnstile();
        if (api) {
          succeed(api);
          return true;
        }
        return false;
      };

      // 复用页面中已有的 Turnstile 脚本（如联系表单注入的），避免重复加载冲突
      const existing =
        (document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null) ??
        (document.querySelector(
          'script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]'
        ) as HTMLScriptElement | null);

      const script = existing ?? document.createElement("script");
      const onLoad = () => {
        if (!checkReady()) fail(new Error("turnstile_missing"), script);
      };
      const onError = () => {
        fail(new Error("turnstile_load_failed"), script);
      };

      timer = window.setTimeout(() => {
        if (!checkReady()) fail(new Error("turnstile_timeout"), existing ? null : script);
      }, TURNSTILE_TIMEOUT_MS);

      // 若复用脚本早已触发过 load 但全局对象延迟挂载，短轮询兜底，避免永久挂起
      poll = window.setInterval(() => {
        checkReady();
      }, 150);

      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });

      if (!existing) {
        script.id = TURNSTILE_SCRIPT_ID;
        script.src = TURNSTILE_SRC;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      } else {
        checkReady();
      }
    });
  }
  return turnstilePromise;
}

const ORDER_TTL_MS = 15 * 60 * 1000;
const POLL_INTERVAL_MS = 2000;
const CONFIRM_TIMEOUT_MS = 45 * 1000;
const RETURN_MARKER = "coffee_return";
const OUT_TRADE_NO_RE = /^C\d+[0-9a-f]{6}$/i;

type Step = "choose" | "redirect" | "confirm" | "done";
type Channel = "pc" | "wap";

interface Order {
  out_trade_no: string;
  pay_url: string;
  channel: Channel;
  expires_at: string;
  amount: number;
}

const errorText: Record<string, string> = {
  amount_invalid: `金额需在 ¥${coffeeLimits.min}–¥${coffeeLimits.max} 之间。`,
  rate_limited: "操作太频繁，请稍等片刻再试。",
  server_config: "支付服务配置异常，请稍后再试或发邮件联系我们。",
  gateway_error: "支付宝下单失败，请稍后再试。",
  storage_failed: "下单失败，请稍后再试。",
  captcha_failed: "人机验证未通过，请重新完成验证后再试。",
  captcha_error: "人机验证服务暂时不可用，请稍后再试。",
};

function formatYuan(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

// 手机浏览器走手机网站支付，其余走电脑网站支付
function detectChannel(): Channel {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  return /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|Windows Phone|BlackBerry|Opera Mini/i.test(ua)
    ? "wap"
    : "pc";
}

// 只允许数字和一个小数点，最多两位小数、整数部分最多三位
function sanitizeAmount(raw: string) {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const [int = "", ...rest] = cleaned.split(".");
  const dec = rest.join("").slice(0, 2);
  const intPart = int.slice(0, 3);
  return rest.length ? `${intPart}.${dec}` : intPart;
}

function CupIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9Z" />
      <path d="M16 10h2.2a2.3 2.3 0 0 1 0 4.6H16" />
      <path d="M8 3.5c0 .9 1 1.2 1 2.1M12 3.5c0 .9 1 1.2 1 2.1" />
    </svg>
  );
}

export default function CoffeeSupport({ variant }: { variant: "banner" | "article" }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("choose");

  const [tierId, setTierId] = useState(coffeeTiers[1].id);
  const [custom, setCustom] = useState(String(coffeeTiers[1].price));
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [expired, setExpired] = useState(false);
  const [confirmTimedOut, setConfirmTimedOut] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [doneAmount, setDoneAmount] = useState(0);

  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  // 点击「去支付」后才在表单内展开人机验证；验证通过自动继续下单
  const [verifying, setVerifying] = useState(false);
  const [captchaRetryTick, setCaptchaRetryTick] = useState(0);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const verifySectionRef = useRef<HTMLDivElement>(null);
  const turnstileBoxRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const createOrderRef = useRef<(token: string) => void>(() => {});

  const amount = useMemo(() => {
    if (custom.trim() !== "") {
      const value = Number(custom);
      if (!Number.isFinite(value)) return null;
      const cents = Math.round(value * 100);
      if (cents < coffeeLimits.min * 100 || cents > coffeeLimits.max * 100) return null;
      return cents / 100;
    }
    return coffeeTiers.find((tier) => tier.id === tierId)?.price ?? null;
  }, [custom, tierId]);

  const resetOrderState = () => {
    setOrder(null);
    setExpired(false);
    setConfirmTimedOut(false);
    setError("");
    setCaptchaError("");
    setVerifying(false);
  };

  // Turnstile token 一次性有效：清掉旧 token，弹层下次打开时重新渲染 widget
  const resetCaptcha = () => {
    setCaptchaToken("");
  };

  const openModal = () => {
    setStep("choose");
    resetOrderState();
    resetCaptcha();
    submittingRef.current = false;
    setSubmitting(false);
    setOpen(true);
  };

  const close = useCallback(() => {
    setVerifying(false);
    setCaptchaError("");
    setOpen(false);
  }, []);

  const backToChoose = () => {
    setStep("choose");
    resetOrderState();
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // 支付宝支付完成后回跳：地址栏带 ?coffee_return=1&out_trade_no=...，读出来后清理参数并确认订单结果
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const outTradeNo = params.get("out_trade_no") || "";
    if (params.get(RETURN_MARKER) !== "1" || !OUT_TRADE_NO_RE.test(outTradeNo)) return;
    // 清掉支付宝追加的一串回跳参数，避免刷新页面时重复触发
    window.history.replaceState(null, "", window.location.pathname);
    setError("");
    setExpired(false);
    setConfirmTimedOut(false);
    setOrder({
      out_trade_no: outTradeNo,
      pay_url: "",
      channel: "pc",
      expires_at: new Date(Date.now() + ORDER_TTL_MS).toISOString(),
      amount: 0,
    });
    setStep("confirm");
    setOpen(true);
  }, []);

  // 从支付宝收银台按浏览器「后退」回来时（bfcache），别停在“正在跳转”的界面
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setOpen(false);
      setStep("choose");
      setOrder(null);
      setExpired(false);
      setConfirmTimedOut(false);
      setError("");
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // 打开时的滚动锁、Esc 关闭、初始焦点与关闭后的焦点归还
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      triggerRef.current?.focus();
    };
  }, [open, close]);

  // 点击「去支付」后在表单内展开人机验证时才渲染 Turnstile；验证通过即刻自动继续下单
  useEffect(() => {
    if (!open || step !== "choose" || !verifying || !CAPTCHA_REQUIRED) return;
    const box = turnstileBoxRef.current;
    if (!box) return;
    let cancelled = false;
    setCaptchaError("");
    // 展开后自动滚动到可见区域，避免在小屏弹窗内被折叠在底部
    verifySectionRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    loadTurnstile()
      .then((api) => {
        if (cancelled || turnstileWidgetRef.current) return;
        if (turnstileBoxRef.current !== box) return;
        try {
          box.innerHTML = "";
          const id = api.render(box, {
            sitekey: TURNSTILE_SITE_KEY,
            action: TURNSTILE_ACTION,
            theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
            size: "flexible",
            callback: (token) => {
              if (cancelled) return;
              setCaptchaToken(token);
              setCaptchaError("");
              // 延迟到微任务再卸载验证容器，避免在 Turnstile 内部回调栈里直接 remove widget
              queueMicrotask(() => {
                if (cancelled) return;
                setVerifying(false);
                createOrderRef.current(token);
              });
            },
            "expired-callback": () => {
              if (cancelled) return;
              setCaptchaToken("");
              setCaptchaError("人机验证已过期，请点击重试。");
            },
            "timeout-callback": () => {
              if (cancelled) return;
              setCaptchaToken("");
              setCaptchaError("人机验证超时，请点击重试。");
            },
            "error-callback": () => {
              if (cancelled) return;
              setCaptchaToken("");
              setCaptchaError("人机验证加载失败，请点击重试。");
            },
          });
          if (cancelled) {
            if (id) api.remove(id);
          } else if (id) {
            turnstileWidgetRef.current = id;
          } else {
            setCaptchaError("人机验证加载失败，请点击重试。");
          }
        } catch {
          setCaptchaError("人机验证加载失败，请点击重试。");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setCaptchaError("人机验证加载失败，请检查网络后重试。");
      });
    return () => {
      cancelled = true;
      const id = turnstileWidgetRef.current;
      turnstileWidgetRef.current = null;
      const api = getTurnstile();
      if (id && api) {
        try {
          api.remove(id);
        } catch {
          /* 忽略清理异常 */
        }
      }
    };
  }, [open, step, verifying, captchaRetryTick]);

  // 回跳后轮询订单状态，支付宝异步通知落库后由这里拿到 paid
  const pendingNo = order?.out_trade_no ?? "";
  useEffect(() => {
    if (step !== "confirm" || !pendingNo || DEMO) return;
    let stopped = false;
    let failures = 0;
    const startedAt = Date.now();
    const poll = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/coffee/orders/${encodeURIComponent(pendingNo)}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = (await res.json()) as { status?: string; amount?: number };
        if (stopped) return;
        failures = 0;
        setError("");
        if (data.status === "paid") {
          setDoneAmount(typeof data.amount === "number" ? data.amount : 0);
          setStep("done");
          return;
        }
        if (data.status === "closed") {
          setExpired(true);
          return;
        }
        if (Date.now() - startedAt > CONFIRM_TIMEOUT_MS) {
          setConfirmTimedOut(true);
        }
      } catch {
        if (stopped) return;
        failures += 1;
        if (failures >= 3) setError("暂时无法确认支付状态，正在重试…");
        if (Date.now() - startedAt > CONFIRM_TIMEOUT_MS) setConfirmTimedOut(true);
      }
    };
    poll();
    const timer = window.setInterval(() => {
      if (stopped) return;
      if (Date.now() - startedAt > CONFIRM_TIMEOUT_MS) {
        setConfirmTimedOut(true);
        window.clearInterval(timer);
        return;
      }
      poll();
    }, POLL_INTERVAL_MS);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [step, pendingNo, retryTick]);

  // 真正创建订单并跳转支付宝收银台；captchaToken 由「去支付」或人机验证回调传入
  const createOrder = async (token: string) => {
    if (submittingRef.current) return;
    if (amount === null) {
      setError(`金额需在 ¥${coffeeLimits.min}–¥${coffeeLimits.max} 之间。`);
      return;
    }
    submittingRef.current = true;
    setError("");
    setSubmitting(true);
    try {
      const channel = detectChannel();
      let data: Order;
      if (DEMO) {
        data = {
          out_trade_no: `DEMO${Date.now()}`,
          pay_url: "https://mingyanginfo.com/tech",
          channel,
          expires_at: new Date(Date.now() + ORDER_TTL_MS).toISOString(),
          amount,
        };
      } else {
        const res = await fetch(`${API_BASE}/api/coffee/orders`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            amount,
            nickname: nickname.trim(),
            message: message.trim(),
            isPublic,
            channel,
            returnPath: window.location.pathname,
            turnstileToken: token,
          }),
        });
        const body = (await res.json().catch(() => null)) as
          | (Partial<Order> & { error?: string })
          | null;
        const payUrl = typeof body?.pay_url === "string" ? body.pay_url : "";
        let validPayUrl = false;
        if (payUrl) {
          try {
            validPayUrl = new URL(payUrl).protocol === "https:";
          } catch {
            validPayUrl = false;
          }
        }
        if (!res.ok || !body?.out_trade_no || !validPayUrl) {
          throw new Error(errorText[body?.error ?? ""] ?? "下单失败，请稍后再试。");
        }
        data = {
          out_trade_no: body.out_trade_no,
          pay_url: payUrl,
          channel: body.channel === "wap" ? "wap" : "pc",
          expires_at: body.expires_at ?? new Date(Date.now() + ORDER_TTL_MS).toISOString(),
          amount: typeof body.amount === "number" ? body.amount : amount,
        };
      }
      setOrder(data);
      setExpired(false);
      setConfirmTimedOut(false);
      setStep("redirect");
      if (!DEMO) {
        // 跳转支付宝收银台（电脑网站支付 / 手机网站支付）
        window.location.assign(data.pay_url);
      }
    } catch (err) {
      const text =
        err instanceof TypeError
          ? "网络异常，请检查网络后重试。"
          : err instanceof Error && err.message
            ? err.message
            : "下单失败，请稍后再试。";
      setError(text);
      // Turnstile token 一次性有效，失败后需重新获取
      if (CAPTCHA_REQUIRED) resetCaptcha();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  createOrderRef.current = (token: string) => {
    void createOrder(token);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || amount === null) {
      if (amount === null) {
        setError(`金额需在 ¥${coffeeLimits.min}–¥${coffeeLimits.max} 之间。`);
      }
      return;
    }
    setError("");
    // 需要人机验证且尚无有效 token：先在表单内展开验证组件，通过后自动继续下单
    if (CAPTCHA_REQUIRED && !captchaToken) {
      setCaptchaError("");
      setVerifying(true);
      return;
    }
    void createOrder(CAPTCHA_REQUIRED ? captchaToken : "");
  };

  const cancelVerify = () => {
    setVerifying(false);
    setCaptchaError("");
  };

  const retryVerify = () => {
    setCaptchaToken("");
    setCaptchaError("");
    setCaptchaRetryTick((value) => value + 1);
  };

  const simulatePaid = () => {
    if (!order) return;
    setDoneAmount(order.amount);
    setStep("done");
  };

  const retryConfirm = () => {
    setConfirmTimedOut(false);
    setError("");
    setRetryTick((value) => value + 1);
  };

  const isBanner = variant === "banner";

  return (
    <>
      {isBanner ? (
        <section
          aria-label="请工程师喝杯咖啡"
          className="mt-16 flex flex-col gap-5 rounded-2xl border border-line bg-surface/30 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8 lg:mt-20"
        >
          <div>
            <div className="font-mono text-[14px] tracking-[0.26em] text-dim">
              BUY US A COFFEE
            </div>
            <p className="mt-2 font-serifcn text-[clamp(1.3rem,2.2vw,1.6rem)] font-semibold leading-snug text-fg">
              这些文章帮你省下了时间？
            </p>
            <p className="mt-2 max-w-xl font-sans text-[16px] leading-[1.8] text-mute">
              明旸技术没有广告，也没有付费墙。如果某篇文章恰好解决了你的问题，可以请写它的工程师喝一杯咖啡。
            </p>
          </div>
          <button
            ref={triggerRef}
            type="button"
            onClick={openModal}
            className="btn btn-ghost shrink-0 self-start sm:self-auto"
          >
            <CupIcon />
            请喝咖啡
          </button>
        </section>
      ) : (
        <section
          aria-label="请工程师喝杯咖啡"
          className="mt-16 flex flex-col gap-5 rounded-2xl border border-line bg-surface/30 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <div className="font-mono text-[14px] tracking-[0.26em] text-dim">
              BUY US A COFFEE
            </div>
            <p className="mt-2 font-serifcn text-[1.3rem] font-semibold leading-snug text-fg">
              读到这里，请工程师喝杯咖啡？
            </p>
            <p className="mt-1.5 max-w-lg font-sans text-[15.5px] leading-[1.8] text-mute">
              如果这篇文章帮到了你，可以请作者喝一杯。款项用于服务器与咖啡基金。
            </p>
          </div>
          <button
            ref={triggerRef}
            type="button"
            onClick={openModal}
            className="btn btn-primary shrink-0 self-start sm:self-auto"
          >
            <CupIcon />
            请喝咖啡
          </button>
        </section>
      )}

      {mounted &&
        open &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
          <div className="coffee-backdrop absolute inset-0" onClick={close} aria-hidden />
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="coffee-title"
            className="coffee-dialog relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-bg shadow-[0_28px_90px_rgb(23_23_27/0.18)] outline-none dark:shadow-[0_28px_90px_rgb(0_0_0/0.5)] sm:w-[min(100%,520px)] sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-4 px-6 pb-3 pt-5 sm:px-7">
              <div>
                <div className="font-mono text-[12px] tracking-[0.28em] text-dim">
                  BUY US A COFFEE
                </div>
                <h2
                  id="coffee-title"
                  className="mt-1.5 font-serifcn text-[1.5rem] font-bold leading-tight text-fg"
                >
                  请工程师喝杯咖啡
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="关闭"
                className="ui-icon-btn shrink-0"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-6 pt-2 sm:px-7">
              {step === "choose" && (
                <form onSubmit={submit} className="space-y-5" noValidate>
                  <div>
                    <div className="font-mono text-[11.5px] tracking-[0.28em] text-dim">
                      选一杯
                    </div>
                    <div
                      role="radiogroup"
                      aria-label="咖啡档位"
                      className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                    >
                      {coffeeTiers.map((tier) => {
                        const customNum = custom.trim() === "" ? null : Number(custom);
                        const active =
                          customNum === null
                            ? tierId === tier.id
                            : Number.isFinite(customNum) && Math.round(customNum * 100) === tier.price * 100;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              setTierId(tier.id);
                              setCustom(String(tier.price));
                              setError("");
                            }}
                            className={`coffee-tier ${active ? "is-active" : ""}`}
                          >
                            <span className="flex items-baseline justify-center gap-0.5">
                              <span className="font-mono text-[13px] text-dim">¥</span>
                              <span className="font-serif text-[1.9rem] italic leading-none text-fg">
                                {tier.price}
                              </span>
                            </span>
                            <span className="mt-2 block font-serifcn text-[15px] font-semibold text-fg">
                              {tier.name}
                            </span>
                            <span className="mt-0.5 block font-mono text-[10.5px] tracking-[0.14em] text-dim">
                              {tier.latin.toUpperCase()}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block">
                    <span className="flex items-baseline justify-between font-mono text-[11.5px] tracking-[0.24em] text-dim">
                      <span>自定义金额</span>
                      <span>
                        ¥{coffeeLimits.min}–¥{coffeeLimits.max}
                      </span>
                    </span>
                    <span className="coffee-field mt-2">
                      <span className="coffee-yen" aria-hidden>
                        ¥
                      </span>
                      <input
                        value={custom}
                        onChange={(event) => {
                          setCustom(sanitizeAmount(event.target.value));
                          setError("");
                        }}
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="想请几杯都行"
                        aria-label="自定义金额（元）"
                      />
                    </span>
                  </label>

                  <div className="space-y-4 border-t border-line pt-5">
                    <label className="block">
                      <span className="font-mono text-[11.5px] tracking-[0.24em] text-dim">
                        称呼 · 选填
                      </span>
                      <input
                        className="coffee-input mt-2"
                        value={nickname}
                        onChange={(event) => setNickname(event.target.value)}
                        maxLength={coffeeLimits.nickname}
                        placeholder="匿名读者"
                      />
                    </label>

                    <label className="block">
                      <span className="flex items-baseline justify-between font-mono text-[11.5px] tracking-[0.24em] text-dim">
                        <span>留言 · 选填</span>
                        <span className="tabular-nums">
                          {message.length}/{coffeeLimits.message}
                        </span>
                      </span>
                      <textarea
                        className="coffee-input coffee-textarea mt-2"
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        maxLength={coffeeLimits.message}
                        rows={2}
                        placeholder="想对作者说的话"
                      />
                    </label>

                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={isPublic}
                        onChange={(event) => setIsPublic(event.target.checked)}
                        className="coffee-check mt-0.5"
                      />
                      <span className="font-sans text-[14px] leading-relaxed text-mute">
                        允许在鸣谢名单里公开我的称呼和留言
                      </span>
                    </label>
                  </div>

                  {verifying && (
                    <div
                      ref={verifySectionRef}
                      className="rounded-lg border border-dashed border-line-strong bg-surface/40 px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] tracking-[0.24em] text-dim">
                          人机验证 · VERIFY
                        </span>
                        <div className="flex items-center gap-3">
                          {captchaError && (
                            <button type="button" className="coffee-link" onClick={retryVerify}>
                              重试
                            </button>
                          )}
                          <button type="button" className="coffee-link" onClick={cancelVerify}>
                            取消
                          </button>
                        </div>
                      </div>
                      <div
                        ref={turnstileBoxRef}
                        className="coffee-turnstile mx-auto mt-2"
                        aria-label="人机验证"
                      />
                      {captchaError && (
                        <p role="alert" className="coffee-error mt-2 text-center">
                          {captchaError}
                        </p>
                      )}
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="coffee-error">
                      {error}
                    </p>
                  )}

                  <div className="space-y-3">
                    <button
                      type="submit"
                      disabled={submitting || verifying || amount === null}
                      className="btn btn-primary w-full justify-center"
                    >
                      {submitting ? (
                        <>
                          <span className="btn-slot">
                            <span className="btn-spin" aria-hidden />
                          </span>
                          正在前往支付宝
                        </>
                      ) : verifying ? (
                        "请完成上方人机验证"
                      ) : (
                        <>
                          去支付 ¥{amount === null ? "--" : formatYuan(amount)}
                          <span aria-hidden>→</span>
                        </>
                      )}
                    </button>
                    <p className="text-center font-mono text-[11px] tracking-[0.14em] text-dim">
                      由支付宝提供支付服务{DEMO ? " · 当前为演示模式" : " · 款项用于服务器与咖啡基金"}
                    </p>
                  </div>
                </form>
              )}

              {step === "redirect" && order && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface/40 px-4 py-3">
                    <div>
                      <div className="font-mono text-[11px] tracking-[0.24em] text-dim">
                        应付金额
                      </div>
                      <div className="mt-1.5 font-serif text-[1.9rem] italic leading-none text-fg">
                        ¥{formatYuan(order.amount)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[11px] tracking-[0.24em] text-dim">
                        支付方式
                      </div>
                      <div className="mt-1.5 font-sans text-[14px] text-fg">
                        {order.channel === "wap" ? "手机网站支付" : "电脑网站支付"}
                      </div>
                    </div>
                  </div>

                  <div className="coffee-wait" role="status" aria-live="polite">
                    {!DEMO && <span className="coffee-dot" aria-hidden />}
                    <span>
                      {DEMO
                        ? "演示模式 · 不会真实扣款，可点击下方按钮模拟支付"
                        : "正在跳转到支付宝收银台…"}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="coffee-error">
                      {error}
                    </p>
                  )}

                  {DEMO ? (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-line-strong bg-surface/40 px-4 py-3">
                      <p className="font-sans text-[13.5px] leading-relaxed text-mute">
                        支付服务尚未接入，不会真实扣款。
                      </p>
                      <button type="button" className="ui-pill-btn shrink-0" onClick={simulatePaid}>
                        模拟支付成功
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <a href={order.pay_url} className="btn btn-primary w-full justify-center">
                        前往支付宝收银台
                        <span aria-hidden>→</span>
                      </a>
                      <p className="text-center font-sans text-[13.5px] leading-relaxed text-mute">
                        支付完成后会自动回到本页确认结果。
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button type="button" className="coffee-link" onClick={backToChoose}>
                      ← 返回修改
                    </button>
                    <button type="button" className="coffee-link" onClick={close}>
                      取消支付
                    </button>
                  </div>
                </div>
              )}

              {step === "confirm" && order && (
                <div className="space-y-5">
                  <div
                    className={`coffee-wait ${expired || confirmTimedOut ? "is-expired" : ""}`}
                    role="status"
                    aria-live="polite"
                  >
                    {!expired && !confirmTimedOut && <span className="coffee-dot" aria-hidden />}
                    <span>
                      {expired
                        ? "订单已关闭，本次未完成支付。"
                        : confirmTimedOut
                          ? "暂时没有查询到支付结果，到账通知可能有延迟。"
                          : "正在确认支付结果，请稍候…"}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="coffee-error">
                      {error}
                    </p>
                  )}

                  {expired ? (
                    <button
                      type="button"
                      onClick={backToChoose}
                      className="btn btn-primary w-full justify-center"
                    >
                      重新选一杯
                      <span aria-hidden>→</span>
                    </button>
                  ) : confirmTimedOut ? (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={retryConfirm}
                        className="btn btn-primary w-full justify-center"
                      >
                        重新查询支付结果
                      </button>
                      <p className="text-center font-sans text-[13.5px] leading-relaxed text-mute">
                        若已完成付款，请稍后再查询或刷新本页；确认到账后留言与鸣谢会自动生效。
                      </p>
                    </div>
                  ) : (
                    <p className="text-center font-sans text-[13.5px] leading-relaxed text-mute">
                      支付完成后会自动确认，无需其他操作。
                    </p>
                  )}

                  <div className="flex items-center justify-center pt-1">
                    <button type="button" className="coffee-link" onClick={close}>
                      关闭
                    </button>
                  </div>
                </div>
              )}

              {step === "done" && (
                <div className="flex flex-col items-center py-3 text-center">
                  <div className="coffee-done-mark" aria-hidden>
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </div>
                  <h3 className="mt-5 font-serifcn text-[1.45rem] font-bold leading-snug text-fg">
                    已收到，谢谢你的一杯咖啡
                  </h3>
                  <p className="mt-3 max-w-[320px] font-sans text-[15.5px] leading-[1.85] text-mute">
                    ¥{formatYuan(doneAmount)} 已支付成功。
                    {nickname.trim() ? `${nickname.trim()}，` : ""}
                    我们会把它变成写到更晚的夜晚和更稳的服务器。
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="btn btn-primary mt-7 w-full justify-center"
                  >
                    继续阅读
                    <span aria-hidden>→</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
