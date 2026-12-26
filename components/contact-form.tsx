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
  render: (el: HTMLElement, opts: Record<string, unknown>) => string | undefined;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};

type RecaptchaApi = {
  ready: (cb: () => void) => void;
  render: (el: HTMLElement, opts: Record<string, unknown>) => number;
  reset: (id?: number) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    grecaptcha?: RecaptchaApi;
  }
}

type Status = "idle" | "sending" | "sent" | "error";

const MAX_MESSAGE_HEIGHT = 360;

// siteverify 错误码 → 用户可读文案
const errorText: Record<string, string> = {
  captcha_missing: "请先完成人机验证。",
  turnstile_failed: "人机验证已失效，请重新验证后发送。",
  recaptcha_failed: "Google 人机验证未通过，请重新勾选后发送。",
  missing_fields: "请填写邮箱与留言内容。",
  invalid_email: "请输入有效的邮箱地址。",
  invalid_body: "提交内容格式有误，请重试。",
  server_config: "服务端验证配置未生效，请通过邮件联系我们。",
  verify_unavailable: "验证服务暂时不可用，请稍后再试。",
  storage_failed: "服务器存储暂时不可用，请稍后再试，或直接发邮件联系我们。",
};

export default function ContactForm() {
  const tsHolder = useRef<HTMLDivElement | null>(null);
  const tsWidgetId = useRef<string | undefined>(undefined);
  const rcHolder = useRef<HTMLDivElement | null>(null);
  const rcWidgetId = useRef<number | undefined>(undefined);
  const fallbackRef = useRef(false);
  const tokenRef = useRef("");
  const sendingRef = useRef(false);

  const [token, setToken] = useState("");
  const [showRecaptcha, setShowRecaptcha] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");
  const [messageLength, setMessageLength] = useState(0);
  const busy = status === "sending";

  const clearToken = useCallback(() => {
    tokenRef.current = "";
    setToken("");
  }, []);

  const fallbackToRecaptcha = useCallback(() => {
    if (fallbackRef.current) return;
    fallbackRef.current = true;
    clearToken();
    const id = tsWidgetId.current;
    tsWidgetId.current = undefined;
    if (id !== undefined) {
      try { window.turnstile?.remove(id); } catch { /* widget 已失效 */ }
    }
    setShowRecaptcha(true);
    setNote("Cloudflare 验证不可用，请完成下方 Google 验证后发送。");
  }, [clearToken]);

  const renderTurnstile = useCallback(() => {
    const holder = tsHolder.current;
    if (fallbackRef.current || !holder || !window.turnstile?.render ||
        tsWidgetId.current !== undefined) return;
    const active = () => !fallbackRef.current && tsHolder.current === holder;
    try {
      const id = window.turnstile.render(holder, {
        sitekey: TURNSTILE_SITE_KEY,
        action: "contact",
        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
        appearance: "always",
        "refresh-expired": "auto",
        callback: (value: string) => {
          if (!active()) return;
          tokenRef.current = value;
          setToken(value);
        },
        "error-callback": () => {
          if (active()) fallbackToRecaptcha();
        },
        "timeout-callback": () => {
          if (active()) fallbackToRecaptcha();
        },
        "expired-callback": () => {
          if (active()) clearToken();
        },
      });
      if (active() && id !== undefined) tsWidgetId.current = id;
      else if (id !== undefined) window.turnstile.remove(id);
    } catch {
      if (active()) fallbackToRecaptcha();
    }
  }, [clearToken, fallbackToRecaptcha]);

  const attachTsHolder = useCallback((el: HTMLDivElement | null) => {
    tsHolder.current = el;
    if (el) {
      renderTurnstile();
    } else {
      // 成功状态会卸载表单，清掉旧 widget，防止“再写一条”复用旧 token。
      const id = tsWidgetId.current;
      tsWidgetId.current = undefined;
      if (id !== undefined) {
        try { window.turnstile?.remove(id); } catch { /* 已移除 */ }
      }
    }
  }, [renderTurnstile]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (tsHolder.current && tsWidgetId.current === undefined) fallbackToRecaptcha();
    }, 10000);
    return () => window.clearTimeout(timeout);
  }, [fallbackToRecaptcha]);

  const renderRecaptcha = useCallback(() => {
    const holder = rcHolder.current;
    if (!fallbackRef.current || !holder || !window.grecaptcha?.render ||
        rcWidgetId.current !== undefined) return;
    const active = () => fallbackRef.current && rcHolder.current === holder;
    try {
      rcWidgetId.current = window.grecaptcha.render(holder, {
        sitekey: RECAPTCHA_SITE_KEY,
        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
        callback: (value: string) => {
          if (!active()) return;
          tokenRef.current = value;
          setToken(value);
          setNote(previous => previous.startsWith("Cloudflare") ? "" : previous);
        },
        "expired-callback": () => {
          if (!active()) return;
          clearToken();
          if (!sendingRef.current) setNote("Google 验证已过期，请重新勾选。");
        },
        "error-callback": () => {
          if (!active()) return;
          clearToken();
          if (!sendingRef.current) setNote("Google 人机验证出错，请刷新页面或直接发邮件联系我们。");
        },
      });
    } catch {
      if (active()) setNote("Google 验证加载失败，请刷新页面或直接发邮件联系我们。");
    }
  }, [clearToken]);

  const readyRecaptcha = useCallback(() => {
    try { window.grecaptcha?.ready(renderRecaptcha); }
    catch { setNote("Google 验证加载失败，请刷新页面或直接发邮件联系我们。"); }
  }, [renderRecaptcha]);

  const attachRcHolder = useCallback((el: HTMLDivElement | null) => {
    rcHolder.current = el;
    if (el) readyRecaptcha();
    else rcWidgetId.current = undefined;
  }, [readyRecaptcha]);

  useEffect(() => {
    if (!showRecaptcha) return;
    const timeout = window.setTimeout(() => {
      if (rcHolder.current && rcWidgetId.current === undefined) {
        setNote("Google 验证加载超时，请刷新页面或直接发邮件联系我们。");
      }
    }, 10000);
    return () => window.clearTimeout(timeout);
  }, [showRecaptcha]);

  const resetVerification = (useRecaptcha: boolean) => {
    clearToken();
    try {
      if (useRecaptcha && rcWidgetId.current !== undefined) {
        window.grecaptcha?.reset(rcWidgetId.current);
      } else if (!useRecaptcha && tsWidgetId.current !== undefined) {
        window.turnstile?.reset(tsWidgetId.current);
      }
    } catch {
      setNote("验证已失效，请刷新页面或直接发邮件联系我们。");
    }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sendingRef.current) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setNote(!email || !message ? errorText.missing_fields : errorText.invalid_email);
      return;
    }

    // token 一次性有效，始终以当前组件的最新回调为准，不读取旧状态或另一种验证码。
    const value = tokenRef.current;
    const useRecaptcha = fallbackRef.current;
    if (!value) {
      setStatus("error");
      setNote(errorText.captcha_missing);
      return;
    }
    sendingRef.current = true;
    setStatus("sending");
    setNote("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          name: String(data.get("name") ?? "").trim(),
          email,
          message,
          turnstileToken: useRecaptcha ? "" : value,
          recaptchaToken: useRecaptcha ? value : "",
        }),
      });
      const result = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (res.ok && result?.ok) {
        clearToken();
        setStatus("sent");
        setMessageLength(0);
        form.reset();
        return;
      }

      setStatus("error");
      if (!useRecaptcha && (result?.error === "server_config" || result?.error === "verify_unavailable")) {
        fallbackToRecaptcha();
        return;
      }
      setNote(result ? errorText[result.error ?? ""] ?? "发送失败，请稍后再试。" :
        "留言接口暂时不可用，请稍后再试，或直接发邮件联系我们。");
      resetVerification(useRecaptcha);
    } catch {
      setStatus("error");
      setNote("发送结果未确认，请稍后重试，或直接发邮件联系我们。");
      resetVerification(useRecaptcha);
    } finally {
      sendingRef.current = false;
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
        onReady={renderTurnstile}
        onError={() => fallbackToRecaptcha()}
      />
      {showRecaptcha && (
        <Script
          src={RECAPTCHA_SRC}
          strategy="afterInteractive"
          crossOrigin="anonymous"
          onReady={readyRecaptcha}
          onError={() => setNote("Google 验证加载失败，请刷新页面或直接发邮件联系我们。")}
        />
      )}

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
                  clearToken();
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
              disabled={busy || !token}
              aria-busy={busy}
              title={token ? "" : "请先完成人机验证"}
              onPointerDown={handleRippleDown}
              onAnimationEnd={handleRippleEnd}
            >
              <span className="btn-label">
                {status === "sending" ? "发送中" : "发送留言"}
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
