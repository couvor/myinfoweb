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
          className="article-brand relative z-10 flex shrink-0 items-center"
          aria-label="明旸信息 — 返回首页"
        >
          <span aria-hidden="true" className="nav-logo" />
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
