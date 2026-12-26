"use client";

// 首页右下角入口：西安邮电大学 第七届创享媒体大赛 入围作品展览
// 首屏露出、可关闭；关闭后记在 localStorage，下次访问不再打扰
import { useEffect, useState } from "react";

const EXHIBITION_URL = "https://cx.mingyanginfo.com";

// 想让它过阵子重新出现，把值改成带版本号的 key（如 "exhibition-popup-closed-2026winter"）
const STORAGE_KEY = "exhibition-popup-closed";

export default function ExhibitionPopup() {
  // SSR 不渲染，挂载后按本地记录决定是否出现，避免已关闭用户闪一下再消失
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") setOpen(false);
    } catch {}
    setReady(true);
  }, []);

  const [compact, setCompact] = useState(true);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!open) return;
    const hero = document.getElementById("top");
    const actions = document.querySelector("#top .hero-actions");
    const sync = () => {
      const height = window.innerHeight;
      const remaining = hero?.getBoundingClientRect().bottom ?? 0;
      setHidden(remaining < height * .7 || height < 520);
      setCompact(window.scrollY > 24 || window.innerWidth < 1024 ||
        (actions?.getBoundingClientRect().bottom ?? height) > height - 230);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  };

  if (!ready || !open) return null;

  return (
    <div hidden={hidden} data-compact={compact} className="exhibition-popup fixed bottom-4 right-4 z-40 w-[264px] max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-bg sm:bottom-6 sm:right-6">
      <button
        type="button"
        onClick={close}
        aria-label="关闭展览入口"
        className="exhibition-close absolute right-2.5 top-2.5 z-10"
      >
        <svg
          width="11"
          height="11"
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

      <a
        href={EXHIBITION_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="西安邮电大学第七届创享媒体大赛入围作品展览，在新窗口打开"
        className="group relative block rounded-2xl p-5"
      >
        <span className="block font-mono text-[15px] tracking-[0.26em] text-dim">
          西安邮电大学
        </span>

        <span className="mt-4 block font-serifcn text-[19px] font-semibold leading-[1.45] text-fg">
          第七届创享媒体大赛
          <br />
          入围作品展览
        </span>

        <span className="mt-5 flex items-center gap-2 border-t border-line pt-4 font-mono text-[16px] tracking-[0.2em] text-accent-soft">
          进入展览
          <span
            aria-hidden
            className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            ↗
          </span>
        </span>
      </a>
    </div>
  );
}
