"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

// 人机验证：Cloudflare Turnstile 常显（低风险自动通过并显示成功状态，高风险需勾选）
const TURNSTILE_SITE_KEY = "0x4AAAAAAFOx-yRO2d8yNr05";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
// 兜底验证：Turnstile 出错/超时才显示 Google reCAPTCHA v2 勾选框（国内可访问镜像域名）
const RECAPTCHA_SITE_KEY = "6Ldnk-EtAAAAANsujJQFeyQNSE4GfJb94eMpKF-q";
const RECAPTCHA_SRC = "https://www.recaptcha.net/recaptcha/api.js?render=explicit&hl=zh-CN";

type TurnstileApi = {
  ready: (cb: () => void) => void;
  render: (el: HTMLElement, opts: Record<string, unknown>) => string | undefined;
  getResponse: (id?: string) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
  execute: (id?: string) => void;
};

type RecaptchaApi = {
  ready: (cb: () => void) => void;
  render: (el: HTMLElement, opts: Record<string, unknown>) => number;
  getResponse: (id?: number) => string;
  reset: (id?: number) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    grecaptcha?: RecaptchaApi;
  }
}

type Status = "idle" | "verifying" | "sending" | "sent" | "error";

const MAX_MESSAGE_HEIGHT = 360;

// siteverify 错误码 → 用户可读文案
const errorText: Record<string, string> = {
  captcha_missing: "请先完成人机验证。",
  turnstile_failed: "进站人机验证未通过，请刷新页面重试。",
  recaptcha_failed: "Google 人机验证未通过，请重新勾选后发送。",
  missing_fields: "请填写邮箱与留言内容。",
  invalid_body: "提交内容格式有误，请重试。",
  server_config: "服务端验证配置未生效，请通过邮件联系我们。",
  verify_unavailable: "验证服务暂时不可用，请稍后再试。",
  storage_failed: "服务器存储暂时不可用，请稍后再试，或直接发邮件联系我们。",
};

export default function ContactForm() {
  const tsHolder = useRef<HTMLDivElement | null>(null);
  const tsWidgetId = useRef<string | undefined>(undefined);
  const tsInteractive = useRef(false);
  const tsTokenRef = useRef("");
  const fallbackRef = useRef(false);
  const tsResolve = useRef<((token: string) => void) | null>(null);
  const tsReject = useRef<((e: Error) => void) | null>(null);

  const rcHolder = useRef<HTMLDivElement | null>(null);
  const rcWidgetId = useRef<number | undefined>(undefined);
  const rcTokenRef = useRef("");

  const [tsReady, setTsReady] = useState(false);
  const [rcReady, setRcReady] = useState(false);
  const [tsToken, setTsToken] = useState("");
  const [rcToken, setRcToken] = useState("");
  const [showRecaptcha, setShowRecaptcha] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");
  const [messageLength, setMessageLength] = useState(0);

  const busy = status === "verifying" || status === "sending";

  // —— Turnstile：进站即验证，token 常备常新 ——
  const settleTsToken = (token?: string) => {
    const resolve = tsResolve.current;
    const reject = tsReject.current;
    tsResolve.current = null;
    tsReject.current = null;
    if (token && resolve) resolve(token);
    else if (!token && reject) reject(new Error("challenge"));
  };

  // 切换到 reCAPTCHA：同一时间只显示一个验证框，Turnstile 必须移除而不是与谷歌框并排
  const fallbackToRecaptcha = useCallback(() => {
    if (fallbackRef.current || tsTokenRef.current) return;
    fallbackRef.current = true;
    tsTokenRef.current = "";
    setTsToken("");
    if (tsWidgetId.current) {
      try { window.turnstile?.remove(tsWidgetId.current); } catch { /* 已移除 */ }
      tsWidgetId.current = undefined;
    }
    setShowRecaptcha(true);
    setNote("Cloudflare 验证不可用，已切换到 Google 验证。");
  }, []);

  const renderTurnstile = useCallback(() => {
    if (!tsHolder.current || !window.turnstile || tsWidgetId.current) return;
    const theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    tsWidgetId.current = window.turnstile.render(tsHolder.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action: "contact",
      theme,
      appearance: "always",
      "refresh-expired": "auto",
      callback: (token: string) => {
        tsTokenRef.current = token;
        setTsToken(token);
        settleTsToken(token);
      },
      "error-callback": () => {
        settleTsToken();
        fallbackToRecaptcha();
      },
      "timeout-callback": () => {
        settleTsToken();
        fallbackToRecaptcha();
      },
      "expired-callback": () => {
        tsTokenRef.current = "";
        setTsToken("");
      },
      "before-interactive-callback": () => {
        tsInteractive.current = true;
      },
      "after-interactive-callback": () => {
        tsInteractive.current = false;
        setNote("");
      },
    });
  }, [fallbackToRecaptcha]);

  const attachTsHolder = useCallback(
    (el: HTMLDivElement | null) => {
      tsHolder.current = el;
      if (!el) {
        tsWidgetId.current = undefined;
        return;
      }
      if (window.turnstile) renderTurnstile();
    },
    [renderTurnstile],
  );

  useEffect(() => {
    // Turnstile 脚本被拦/加载挂住时 error-callback 永远不会触发，10 秒无脚本就切谷歌
    const t = setTimeout(() => {
      if (!window.turnstile) fallbackToRecaptcha();
    }, 10000);
    return () => clearTimeout(t);
  }, [fallbackToRecaptcha]);

  useEffect(() => {
    // 不能用 turnstile.ready()：next/script 注入的 api.js 带 async 属性，ready() 会直接抛
    // TurnstileError 炸掉整个应用；onReady 已保证脚本执行完毕，显式渲染直接调用即可
    if (tsReady) renderTurnstile();
  }, [tsReady, renderTurnstile]);

  // —— reCAPTCHA v2 勾选框 ——
  const renderRecaptcha = useCallback(() => {
    if (!rcHolder.current || !window.grecaptcha || rcWidgetId.current !== undefined) return;
    const theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    rcWidgetId.current = window.grecaptcha.render(rcHolder.current, {
      sitekey: RECAPTCHA_SITE_KEY,
      theme,
      callback: (t: string) => { rcTokenRef.current = t; setRcToken(t); setNote(""); },
      "expired-callback": () => {
        rcTokenRef.current = "";
        setRcToken("");
        setNote("Google 验证已过期，请重新勾选。");
      },
      "error-callback": () => {
        rcTokenRef.current = "";
        setRcToken("");
        setNote("Google 人机验证出错，请重试。");
      },
    });
  }, []);

  const attachRcHolder = useCallback(
    (el: HTMLDivElement | null) => {
      rcHolder.current = el;
      if (!el) {
        rcWidgetId.current = undefined;
        return;
      }
      if (window.grecaptcha) renderRecaptcha();
    },
    [renderRecaptcha],
  );

  useEffect(() => {
    if (rcReady && showRecaptcha) window.grecaptcha?.ready(renderRecaptcha);
  }, [rcReady, showRecaptcha, renderRecaptcha]);

  const resetTurnstile = () => {
    tsTokenRef.current = "";
    setTsToken("");
    if (tsWidgetId.current) window.turnstile?.reset(tsWidgetId.current);
  };
  const resetRecaptcha = () => {
    rcTokenRef.current = "";
    setRcToken("");
    window.grecaptcha?.reset(rcWidgetId.current);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;

    // 提交时以组件实时响应为准，避免状态闭包里拿到旧 token
    const recaptchaToken =
      rcTokenRef.current ||
      rcToken ||
      (rcWidgetId.current !== undefined
        ? window.grecaptcha?.getResponse(rcWidgetId.current)
        : "");
    if (!recaptchaToken && !tsTokenRef.current && !tsToken) {
      setStatus("error");
      setNote(errorText.captcha_missing);
      return;
    }

    const form = e.currentTarget;

    // Turnstile token 应在进站时就绪；过期自动续签。缺失时（被消耗/出错）重跑一遍并等待结果
    let turnstileToken = fallbackRef.current
      ? ""
      : tsTokenRef.current ||
        tsToken ||
        (tsWidgetId.current
          ? window.turnstile?.getResponse(tsWidgetId.current) ?? ""
          : "");
    if (!turnstileToken && !recaptchaToken) {
      setStatus("verifying");
      setNote("");
      if (!tsInteractive.current) resetTurnstile();
      try {
        turnstileToken = await new Promise<string>((resolve, reject) => {
          tsResolve.current = resolve;
          tsReject.current = reject;
        });
      } catch {
        tsInteractive.current = false;
        setStatus("error");
        setNote(errorText.turnstile_failed);
        resetTurnstile();
        return;
      }
    }

    setStatus("sending");
    setNote("");
    const data = new FormData(form);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          turnstileToken,
          recaptchaToken,
        }),
      });
      const result = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && result.ok) {
        setStatus("sent");
        setMessageLength(0);
        form.reset();
        // Turnstile token 已被服务器消耗，回来再写时需要重新签发
        tsTokenRef.current = "";
        setTsToken("");
        if (tsWidgetId.current) window.turnstile?.reset(tsWidgetId.current);
        resetRecaptcha();
      } else {
        setStatus("error");
        setNote(errorText[result.error ?? ""] ?? "发送失败，请稍后再试。");
        // 两个 token 在 siteverify 时都会被消耗，失败后全部重置
        resetTurnstile();
        resetRecaptcha();
      }
    } catch {
      setStatus("error");
      setNote("网络异常，请稍后再试。");
      resetTurnstile();
      resetRecaptcha();
    }
  };

  // 卡片高光跟随指针
  const handleSheetMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };
  const handleSheetLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--mx");
    e.currentTarget.style.removeProperty("--my");
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    setMessageLength(el.value.length);
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_MESSAGE_HEIGHT)}px`;
  };

  // 按钮点击涟漪
  const handleRippleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    if (btn.disabled) return;
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty("--rx", `${e.clientX - rect.left}px`);
    btn.style.setProperty("--ry", `${e.clientY - rect.top}px`);
    btn.classList.remove("rippling");
    void btn.offsetWidth;
    btn.classList.add("rippling");
  };
  const handleRippleEnd = (e: React.AnimationEvent<HTMLButtonElement>) => {
    if (e.animationName === "contact-btn-ripple") {
      e.currentTarget.classList.remove("rippling");
    }
  };

  const sent = status === "sent";

  return (
    <>
      <Script
        src={TURNSTILE_SRC}
        strategy="afterInteractive"
        crossOrigin="anonymous"
        onReady={() => setTsReady(true)}
        onError={() => fallbackToRecaptcha()}
      />
      <Script
        src={RECAPTCHA_SRC}
        strategy="lazyOnload"
        crossOrigin="anonymous"
        onReady={() => setRcReady(true)}
      />

      {sent ? (
        <div
          className="contact-sheet"
          aria-live="polite"
          onMouseMove={handleSheetMove}
          onMouseLeave={handleSheetLeave}
        >
          <div className="contact-sheet-head">
            <span className="contact-sheet-title">
              <i aria-hidden="true" />
              留言
            </span>
          </div>
          <div className="contact-sent-body">
            <p className="contact-sent-title">
              已收到。
              <span className="it"> Thank you.</span>
            </p>
            <p className="contact-sent-note">留言已送达，我们会通过你留下的邮箱与你联系。</p>
            <div className="contact-sent-rule" aria-hidden="true" />
            <div className="contact-sent-meta">
              <span>回复渠道 · 邮箱</span>
              <span>状态 · 已进入收件队列</span>
            </div>
            <div className="contact-sent-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onPointerDown={handleRippleDown}
                onAnimationEnd={handleRippleEnd}
                onClick={() => {
                  setRcToken("");
                  setMessageLength(0);
                  setStatus("idle");
                  setNote("");
                }}
              >
                <span className="btn-label">再写一条</span>
                <span aria-hidden className="btn-slot">
                  <span className="btn-arrow">↺</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form
          className="contact-sheet"
          onSubmit={onSubmit}
          noValidate
          onMouseMove={handleSheetMove}
          onMouseLeave={handleSheetLeave}
        >
          <div className="contact-sheet-head">
            <span className="contact-sheet-title">
              <i aria-hidden="true" />
              留言
            </span>
          </div>

          <div className="contact-fields-row">
            <div className="contact-field">
              <label htmlFor="cf-name" className="contact-label">
                姓名
              </label>
              <input
                id="cf-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={80}
                className="contact-input"
              />
            </div>
            <div className="contact-field">
              <label htmlFor="cf-email" className="contact-label">
                邮箱
              </label>
              <input
                id="cf-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={200}
                className="contact-input"
              />
            </div>
          </div>

          <div className="contact-field contact-field-message">
            <label htmlFor="cf-message" className="contact-label">
              留言
            </label>
            <textarea
              id="cf-message"
              name="message"
              required
              rows={2}
              maxLength={5000}
              className="contact-input"
              onChange={handleMessageChange}
            />
            <span className="contact-count" aria-hidden="true">
              {messageLength} / 5000
            </span>
          </div>

          <div className="contact-submit">
            <div className="contact-verify">
              {!showRecaptcha && (
                <div ref={attachTsHolder} className="contact-turnstile" aria-label="人机验证" />
              )}
              {showRecaptcha && <div ref={attachRcHolder} aria-label="Google 人机验证" />}
              {note && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`contact-note ${status === "error" ? "is-error" : ""}`}
                >
                  {note}
                </p>
              )}
            </div>
            <button
              type="submit"
              className={`btn btn-primary ${busy ? "is-loading" : ""}`}
              disabled={busy || (!rcToken && !tsToken)}
              aria-busy={busy}
              title={rcToken || tsToken ? "" : "请先完成人机验证"}
              onPointerDown={handleRippleDown}
              onAnimationEnd={handleRippleEnd}
            >
              <span className="btn-label">
                {status === "verifying"
                  ? "人机验证中"
                  : status === "sending"
                    ? "发送中"
                    : "发送留言"}
              </span>
              <span aria-hidden className="btn-slot">
                {busy ? <span className="btn-spin" /> : <span className="btn-arrow">→</span>}
              </span>
            </button>
          </div>
        </form>
      )}
    </>
  );
}
