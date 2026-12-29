"use client";

import { useRef } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";

interface SubpageNavbarProps {
  backHref: string;
  backLabel: string;
  ariaLabel: string;
}

export default function SubpageNavbar({
  backHref,
  backLabel,
  ariaLabel,
}: SubpageNavbarProps) {
  const glassRef = useRef<HTMLElement>(null);

  // 液态玻璃：高光跟随指针，与主站导航保持一致
  const handleMove = (e: React.MouseEvent) => {
    const el = glassRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        ref={glassRef}
        onMouseMove={handleMove}
        onMouseLeave={() => glassRef.current?.style.setProperty("--mx", "50%")}
        aria-label={ariaLabel}
        className="article-glass glass is-scrolled mx-auto flex h-14 max-w-[1360px] items-center justify-between rounded-2xl px-4 sm:px-6"
      >
        <Link
          href="/"
          className="article-brand group relative z-10 flex items-center"
          aria-label="明旸信息 — 返回首页"
        >
          {/* 中英组合横版 logo：亮底/深底两套，按主题切换（见 globals.css .nav-logo） */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-lockup-light.svg"
            alt=""
            width={684}
            height={176}
            className="nav-logo nav-logo-light"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-lockup-dark.svg"
            alt=""
            width={684}
            height={176}
            className="nav-logo nav-logo-dark"
          />
        </Link>
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <Link href={backHref} className="ui-pill-btn">
            {backLabel} <span aria-hidden>↩</span>
          </Link>
          <Link href="/" className="ui-pill-btn home-return">返回主站</Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
