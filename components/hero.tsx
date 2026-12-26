"use client";

import { useEffect, useState } from "react";

const BRAND = "明旸信息";

type Slogan = {
  line1: string;
  line2: string;
  /** 第二行里要用强调色的词（可多个），不传则整行常规色 */
  accent?: string[];
};

const SLOGANS: Slogan[] = [
  { line1: "以技术连接未来，", line2: "用智能创造价值", accent: ["智能"] },
  { line1: "突破技术的边界，", line2: "探索无限的可能", accent: ["无限", "可能"] },
  { line1: "让想象不再设限，", line2: "让可能不止于此。", accent: ["可能"] },
  { line1: "超越已知的世界，", line2: "创造未知的可能", accent: ["创造", "可能"] },
];

function HeroTitle() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const reset = () => {
      window.clearInterval(timer);
      setIndex(0);
      if (motion.matches) return;
      let step = 0;
      timer = window.setInterval(() => {
        step += 1;
        setIndex(step % SLOGANS.length);
        if (step === SLOGANS.length) window.clearInterval(timer);
      }, 5600);
    };
    reset();
    motion.addEventListener("change", reset);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", reset);
    };
  }, []);
  const slogan = SLOGANS[index];
  return (
    <div className="hero-stage relative">
      <h1 className="hero-title font-serifcn font-black leading-[1.18] tracking-[-0.02em]">
        <span className="sr-only">{BRAND}。{SLOGANS[0].line1}{SLOGANS[0].line2}</span>
        <span key={index} aria-hidden="true" className="block">
          <span className="hero-title-soft block">{slogan.line1}</span>
          <span className="block">
            {Array.from(slogan.line2).map((char, i) => {
              const accented = slogan.accent?.some(word => {
                const start = slogan.line2.indexOf(word);
                return start >= 0 && i >= start && i < start + word.length;
              });
              return <span key={i} className={accented ? "hero-accent" : undefined}>{char}</span>;
            })}
          </span>
        </span>
      </h1>
      <svg className="brand-orbit" aria-hidden="true" viewBox="80 120 460 430" fill="none" stroke="currentColor">
        <circle cx="305" cy="335" r="194" strokeDasharray="2 6" />
        <circle cx="305" cy="335" r="146" opacity=".35" />
        <path opacity=".45" d="M90 355H515M305 130V540M155 355L455 220 385 458Z" strokeDasharray="4 6" />
        <path strokeWidth="3" d="M385 310Q340 285 305 280Q210 316 155 355Q230 355 285 410L385 458" />
        {[[155,355,15],[305,280,12],[385,310,8],[285,410,11],[385,458,9]].map(([x,y,r]) => (
          <g key={y}>
            <circle cx={x} cy={y} r={r + 9} />
            <circle cx={x} cy={y} r={r} fill="currentColor" />
          </g>
        ))}
        <path fill="currentColor" d="M455 184Q460 215 491 220Q460 225 455 256Q450 225 419 220Q450 215 455 184Z" />
      </svg>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-clip">
      {/* 环境光 + 精细网格 */}
      <div
        aria-hidden
        className="ambient parallax left-[-12vw] top-[-14%] h-[62vh] w-[76vw] bg-accent opacity-[0.13]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_78%_64%_at_52%_36%,black_28%,transparent_100%)]"
      />
      {/* 品牌空心大字 */}
      <div
        aria-hidden
        className="text-outline pointer-events-none absolute -right-8 top-[14vh] select-none font-serif text-[21vw] italic leading-none"
      >
        Mingyang
      </div>

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 pb-16 pt-32 lg:px-12">
        <div className="rise mb-12 flex items-center justify-between border-b border-line pb-5 font-mono text-[11.5px] tracking-[0.22em] text-dim">
        </div>

        <HeroTitle />

        <div className="rise rise-3 mt-14 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <p className="hero-copy max-w-[34rem] text-base leading-[1.85] text-mute">
            明旸信息专注
            <span className="text-fg">软件供应链安全</span>与
            <span className="text-fg">教育辅助</span>
            两大场景的人工智能产品研发。
          </p>
          <div className="hero-actions flex shrink-0 flex-wrap items-center gap-3">
            <a href="#products" className="btn btn-primary">
              探索产品 <span aria-hidden>→</span>
            </a>
            <a href="#contact" className="btn btn-ghost">
              联系我们
            </a>
          </div>
        </div>
      </div>

      <div className="rise rise-4 relative mx-auto w-full max-w-[1440px] px-6 pb-9 lg:px-12">
        <div className="flex items-center justify-end border-t border-line pt-5 font-mono text-[11.5px] tracking-[0.2em] text-dim">
          <span className="flex items-center gap-4">
            <span className="relative h-9 w-px overflow-hidden bg-line-strong">
              <span className="cue-line absolute inset-0 bg-accent-soft" />
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
