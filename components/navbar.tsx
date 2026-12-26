"use client";

import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/theme-toggle";

// 导航（桌面端与移动端汉堡菜单共用）
const links = [
  { href: "/team", cn: "公司人事", en: "TEAM" },
  { href: "/tech", cn: "明旸技术", en: "TECH" },
  { href: "/responsibility", cn: "明旸责任", en: "RESPONSIBILITY" },
  { href: "#contact", cn: "联系我们", en: "CONTACT" },
  { href: "https://my.mingyanginfo.com", cn: "明旸论坛", en: "FORUM", external: true },
];

// 登录页地址：腾讯云服务器上的认证服务
const LOGIN_URL = "https://x.mingyanginfo.com";

export default function Navbar({ current = "/" }: { current?: "/" | "/tech" | "/team" | "/responsibility" }) {
  const [open, setOpen] = useState(false);
  const glassRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const sync = () => { const el = glassRef.current; if (!el) return; const on = el.classList.contains("is-scrolled"); el.classList.toggle("is-scrolled", on ? window.scrollY > 10 : window.scrollY > 64); };
    const reset = () => setOpen(false);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") reset();
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    desktop.addEventListener("change", reset);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", sync);
      desktop.removeEventListener("change", reset);
      window.removeEventListener("keydown", escape);
    };
  }, []);

  // 液态玻璃：高光跟随指针
  const handleMove = (e: React.MouseEvent) => {
    const el = glassRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  };

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4${current === "/" ? " nav-home" : ""}`}>
      <nav
        ref={glassRef}
        onMouseMove={handleMove}
        onMouseLeave={() => glassRef.current?.style.setProperty("--mx", "50%")}
        aria-label="主导航"
        className="site-glass glass mx-auto flex h-14 max-w-[1360px] items-center justify-between rounded-2xl px-4 sm:px-6"
      >
        <a
          href={current === "/" ? "#top" : "/"}
          onClick={() => setOpen(false)}
          className="group relative z-10 flex shrink-0 items-baseline gap-3"
          aria-label={current === "/" ? "明旸信息 — 返回顶部" : "明旸信息 — 返回首页"}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-icon.svg?v=2"
            alt=""
            width={30}
            height={25}
            className="translate-y-[3px] transition-transform duration-700 ease-out group-hover:rotate-[10deg]"
          />
          <span className="font-serifcn text-[17px] font-semibold tracking-[0.1em] text-fg">
            明旸信息
          </span>
          <span className="hidden font-mono text-[11px] tracking-[0.34em] text-dim xl:inline">
            MINGYANGINFO
          </span>
        </a>

        <div className="relative z-10 hidden items-center gap-4 lg:flex xl:gap-6">
          {current !== "/" && <a href="/" className="ui-pill-btn home-return">返回主站</a>}
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href === "#contact" && current !== "/" ? "/#contact" : l.href}
              aria-current={current === l.href ? "page" : undefined}
              {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
              className="link-slide font-mono text-[12px] tracking-[0.2em] text-mute transition-colors duration-300 hover:text-fg"
            >
              {l.cn}
            </a>
          ))}
          <a
            href="https://github.com/xamyinfo/monitus"
            target="_blank"
            rel="noreferrer"
            aria-label="Monitus GitHub 仓库"
            className="nav-github-link"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
          </a>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href={LOGIN_URL}
              className="ui-pill-btn"
            >
              登录
            </a>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 lg:hidden">
          {current !== "/" && <a href="/" className="ui-pill-btn home-return">返回主站</a>}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "关闭菜单" : "打开菜单"}
            className="ui-menu-btn"
          >
            <span
              className={`h-px w-6 bg-fg transition-transform duration-300 ${
                open ? "translate-y-[4px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-6 bg-fg transition-transform duration-300 ${
                open ? "-translate-y-[4px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* 移动端全屏菜单 */}
      <div
        inert={!open}
        className={`fixed overflow-y-auto inset-x-3 bottom-3 top-[76px] rounded-2xl border border-line bg-bg transition-opacity duration-500 sm:inset-x-5 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav
          aria-label="移动端导航"
          className="flex min-h-full flex-col justify-center px-7 py-6"
        >
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href === "#contact" && current !== "/" ? "/#contact" : l.href}
              aria-current={current === l.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`group flex items-baseline gap-4 border-b border-line py-4 transition-all duration-700 ease-out ${
                open ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
              }`}
              style={{ transitionDelay: `${80 + i * 70}ms` }}
            >
              <span className="font-serifcn text-4xl font-semibold text-fg transition-colors group-hover:text-accent-soft">
                {l.cn}
              </span>
            </a>
          ))}
          <a
            href="https://github.com/xamyinfo/monitus"
            target="_blank"
            rel="noreferrer"
            className={`mt-10 flex items-center gap-2 font-mono text-[12px] tracking-[0.28em] text-mute transition-all duration-700 ${
              open ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDelay: "380ms" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
            GITHUB
          </a>
          <a
            href={LOGIN_URL}
            className={`flex items-center gap-2 pt-8 font-mono text-[12px] tracking-[0.28em] text-mute transition-all duration-700 hover:text-fg ${
              open ? "opacity-100" : "opacity-0"
            }`}
            style={{ transitionDelay: "450ms" }}
          >
            登录
            <span aria-hidden>→</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
