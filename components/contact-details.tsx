"use client";

import { useEffect, useRef, useState } from "react";

const EMAIL = "hr@mingyanginfo.com";
const GITHUB_URL = "https://github.com/xamyinfo/monitus";
const WECHAT_NAME = "学桥";
const ADDRESS = "陕西省西安市雁塔区电子三路悦熙广场";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续走降级方案
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function CopyButton({
  copied,
  label,
  value,
  onCopy,
}: {
  copied: boolean;
  label: string;
  value: string;
  onCopy: (value: string, label: string) => void;
}) {
  return (
    <button
      type="button"
      className={`ui-icon-btn details-copy ${copied ? "is-copied" : ""}`}
      data-copied-label="已复制"
      aria-label={`复制${label}`}
      onClick={() => onCopy(value, label)}
    >
      <span className="copy-icon" aria-hidden="true">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </svg>
      </span>
      <span className="check-icon" aria-hidden="true">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
    </button>
  );
}

export default function ContactDetails() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (value: string, label: string) => {
    const ok = await writeClipboard(value);
    if (!ok) {
      setStatus("复制失败，请手动选择");
      return;
    }
    setCopiedKey(label);
    setStatus(`已复制${label}`);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="contact-details">
      <div className="contact-details-head">
        <span className="contact-details-title">
          <i aria-hidden="true" />
          关于我们
        </span>
      </div>

      <p className="contact-details-intro">
        想把墨鉴接入构建流程，可以告诉我们项目语言和现有工具。想交流学桥的使用体验，欢迎描述一次备课、批改或家长沟通中遇到的具体问题。
      </p>

      <div className="contact-details-primary">
        <span className="contact-details-icon" aria-hidden="true">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3.5 7 8.5 6 8.5-6" />
          </svg>
        </span>
        <div className="contact-details-primary-text">
          <span className="contact-details-primary-label">官方邮箱</span>
          <a className="contact-details-email" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
        </div>
        <CopyButton
          copied={copiedKey === "邮箱地址"}
          label="邮箱地址"
          value={EMAIL}
          onCopy={handleCopy}
        />
      </div>

      <div className="contact-details-list">
        <div className="contact-details-row">
          <a
            className="contact-details-row-main"
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
          >
            <span className="contact-details-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </span>
            <span className="contact-details-text">
              <span className="contact-details-label">GitHub</span>
              <span className="contact-details-value">xamyinfo/monitus</span>
            </span>
          </a>
          <CopyButton
            copied={copiedKey === "GitHub 链接"}
            label="GitHub 链接"
            value={GITHUB_URL}
            onCopy={handleCopy}
          />
        </div>

        <div className="contact-details-row">
          <span className="contact-details-icon" aria-hidden="true">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 16.5H7l-3 2v-3.2A6.5 6.5 0 1 1 9 16.5Z" />
              <path d="M14.5 8.2a5.5 5.5 0 0 1 5.3 7l.2 3-2.5-1.6a5.5 5.5 0 1 1-3-8.4Z" />
              <circle cx="7.6" cy="9.6" r=".7" fill="currentColor" stroke="none" />
              <circle cx="11" cy="9.6" r=".7" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="contact-details-text">
            <span className="contact-details-label">微信小程序</span>
            <span className="contact-details-value">搜索「{WECHAT_NAME}」</span>
          </span>
          <CopyButton
            copied={copiedKey === "小程序名称"}
            label="小程序名称"
            value={WECHAT_NAME}
            onCopy={handleCopy}
          />
        </div>

        <div className="contact-details-row">
          <span className="contact-details-icon" aria-hidden="true">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 21s6.5-5.4 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.6 12 21 12 21Z" />
              <circle cx="12" cy="10.5" r="2.3" />
            </svg>
          </span>
          <span className="contact-details-text">
            <span className="contact-details-value">{ADDRESS}</span>
          </span>
          <CopyButton
            copied={copiedKey === "地址"}
            label="地址"
            value={ADDRESS}
            onCopy={handleCopy}
          />
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
