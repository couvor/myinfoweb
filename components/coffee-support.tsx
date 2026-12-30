"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import CoffeeQr from "@/components/coffee-qr";
import { coffeeLimits, coffeeTiers } from "@/data/coffee";

// 「请工程师喝杯咖啡」入口与支付弹窗。
//
// 支付服务独立部署在 https://pay.mingyanginfo.com，接口约定：
//   POST {API_BASE}/api/coffee/orders
//        请求 { amount: number(元, 最多两位小数), nickname, message, isPublic }
//        返回 { out_trade_no, qr_code, expires_at(ISO), amount }
//   GET  {API_BASE}/api/coffee/orders/{out_trade_no}
//        返回 { status: "pending" | "paid" | "closed", paid_at? }
//
// 构建时未配置 NEXT_PUBLIC_COFFEE_API 则进入演示模式：二维码与轮询都是本地模拟，
// 不会真实扣款，方便预览与本地开发；后端上线后在构建环境里配置该变量即切换为真实支付。
const API_BASE = (process.env.NEXT_PUBLIC_COFFEE_API ?? "").replace(/\/+$/, "");
const DEMO = API_BASE === "";

const ORDER_TTL_MS = 15 * 60 * 1000;
const POLL_INTERVAL_MS = 2000;

type Step = "choose" | "pay" | "done";

interface Order {
  out_trade_no: string;
  qr_code: string;
  expires_at: string;
  amount: number;
}

const errorText: Record<string, string> = {
  amount_invalid: `金额需在 ¥${coffeeLimits.min}–¥${coffeeLimits.max} 之间。`,
  rate_limited: "操作太频繁，请稍等片刻再试。",
  server_config: "支付服务配置异常，请稍后再试或发邮件联系我们。",
  gateway_error: "支付宝下单失败，请稍后再试。",
};

function formatYuan(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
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
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("choose");

  const [tierId, setTierId] = useState(coffeeTiers[1].id);
  const [custom, setCustom] = useState("");
  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [expired, setExpired] = useState(false);
  const [doneAmount, setDoneAmount] = useState(0);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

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

  const openModal = () => {
    setStep("choose");
    setOrder(null);
    setExpired(false);
    setError("");
    setSubmitting(false);
    setOpen(true);
  };

  const close = useCallback(() => setOpen(false), []);

  const backToChoose = () => {
    setStep("choose");
    setOrder(null);
    setExpired(false);
    setError("");
  };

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

  // 二维码有效期倒计时
  useEffect(() => {
    if (step !== "pay" || !order) return;
    const deadline = order.expires_at ? new Date(order.expires_at).getTime() : Date.now() + ORDER_TTL_MS;
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      setRemaining(left);
      if (left <= 0) setExpired(true);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [step, order]);

  // 轮询订单状态，支付宝异步通知落库后由这里拿到 paid
  useEffect(() => {
    if (step !== "pay" || !order || DEMO || expired) return;
    let stopped = false;
    let failures = 0;
    const poll = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/coffee/orders/${encodeURIComponent(order.out_trade_no)}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = (await res.json()) as { status?: string };
        if (stopped) return;
        failures = 0;
        setError("");
        if (data.status === "paid") {
          setDoneAmount(order.amount);
          setStep("done");
        } else if (data.status === "closed") {
          setExpired(true);
        }
      } catch {
        if (stopped) return;
        failures += 1;
        if (failures >= 3) setError("暂时无法确认支付状态，正在重试…");
      }
    };
    poll();
    const timer = window.setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [step, order, expired]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || amount === null) return;
    setError("");
    setSubmitting(true);
    try {
      let data: Order;
      if (DEMO) {
        data = {
          out_trade_no: `DEMO${Date.now()}`,
          qr_code: "https://mingyanginfo.com/tech",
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
          }),
        });
        const body = (await res.json().catch(() => null)) as
          | (Partial<Order> & { error?: string })
          | null;
        if (!res.ok || !body?.out_trade_no || !body?.qr_code) {
          throw new Error(errorText[body?.error ?? ""] ?? "下单失败，请稍后再试。");
        }
        data = {
          out_trade_no: body.out_trade_no,
          qr_code: body.qr_code,
          expires_at: body.expires_at ?? new Date(Date.now() + ORDER_TTL_MS).toISOString(),
          amount: typeof body.amount === "number" ? body.amount : amount,
        };
      }
      setOrder(data);
      setExpired(false);
      setStep("pay");
    } catch (err) {
      const text =
        err instanceof TypeError
          ? "网络异常，请检查网络后重试。"
          : err instanceof Error && err.message
            ? err.message
            : "下单失败，请稍后再试。";
      setError(text);
    } finally {
      setSubmitting(false);
    }
  };

  const simulatePaid = () => {
    if (!order) return;
    setDoneAmount(order.amount);
    setStep("done");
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

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
          <div className="coffee-backdrop absolute inset-0" onClick={close} aria-hidden />
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="coffee-title"
            className="coffee-dialog relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-bg shadow-[0_28px_90px_rgb(23_23_27/0.18)] outline-none dark:shadow-[0_28px_90px_rgb(0_0_0/0.5)] sm:w-[min(100%,452px)] sm:rounded-2xl"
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
                      className="mt-2.5 grid grid-cols-3 gap-2.5"
                    >
                      {coffeeTiers.map((tier) => {
                        const active = custom.trim() === "" && tierId === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              setTierId(tier.id);
                              setCustom("");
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

                  {error && (
                    <p role="alert" className="coffee-error">
                      {error}
                    </p>
                  )}

                  <div className="space-y-3">
                    <button
                      type="submit"
                      disabled={submitting || amount === null}
                      className="btn btn-primary w-full justify-center"
                    >
                      {submitting ? (
                        <>
                          <span className="btn-slot">
                            <span className="btn-spin" aria-hidden />
                          </span>
                          正在创建订单
                        </>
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

              {step === "pay" && order && (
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
                        剩余时间
                      </div>
                      <div
                        className={`mt-1.5 font-mono text-[1.5rem] leading-none tabular-nums ${
                          expired ? "text-dim" : "text-fg"
                        }`}
                      >
                        {expired ? "已过期" : formatCountdown(remaining)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className={`coffee-qr ${expired ? "is-dim" : ""}`}>
                      <CoffeeQr text={order.qr_code} label="支付宝付款二维码" />
                    </div>
                    <p className="mt-4 text-center font-sans text-[14.5px] leading-relaxed text-mute">
                      <span className="hidden sm:inline">用支付宝扫描二维码完成支付</span>
                      <span className="sm:hidden">
                        手机上可直接
                        <a
                          href={order.qr_code}
                          target="_blank"
                          rel="noreferrer"
                          className="link-slide ml-1 text-accent-soft"
                        >
                          打开支付宝付款
                        </a>
                      </span>
                    </p>
                  </div>

                  <div
                    className={`coffee-wait ${expired ? "is-expired" : ""}`}
                    role="status"
                    aria-live="polite"
                  >
                    {!expired && <span className="coffee-dot" aria-hidden />}
                    <span>
                      {expired
                        ? "二维码已过期，未支付的订单不会扣款。"
                        : DEMO
                          ? "演示模式 · 不会真实扣款，可点击下方按钮模拟支付"
                          : "正在等待支付结果，付款后会自动跳转…"}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="coffee-error">
                      {error}
                    </p>
                  )}

                  {DEMO && !expired && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-line-strong bg-surface/40 px-4 py-3">
                      <p className="font-sans text-[13.5px] leading-relaxed text-mute">
                        支付服务尚未接入，二维码仅作展示。
                      </p>
                      <button type="button" className="ui-pill-btn shrink-0" onClick={simulatePaid}>
                        模拟支付成功
                      </button>
                    </div>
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
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <button type="button" className="coffee-link" onClick={backToChoose}>
                        ← 返回修改
                      </button>
                      <button type="button" className="coffee-link" onClick={close}>
                        取消支付
                      </button>
                    </div>
                  )}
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
        </div>
      )}
    </>
  );
}
