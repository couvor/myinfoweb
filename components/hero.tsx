"use client";

import { useEffect, useState, type ReactNode } from "react";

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

/** 模拟人手敲击：汉字约 150ms，标点后稍长，叠加极小的确定性抖动 */
function typingPace(char: string) {
  const jitter = ((char.codePointAt(0) ?? 0) % 3) * 8 - 8;
  if (char === "，" || char === ",") return 460;
  if (char === "。" || char === "！" || char === "？") return 520;
  return 150 + jitter;
}

/** 在完整句子里找出需要着色的区间（按已敲出的前缀裁剪后再渲染） */
function accentRanges(full: string, words: string[]): [number, number][] {
  const ranges: [number, number][] = [];
  for (const word of words) {
    if (!word) continue;
    let from = 0;
    while (from <= full.length - word.length) {
      const at = full.indexOf(word, from);
      if (at < 0) break;
      ranges.push([at, at + word.length]);
      from = at + word.length;
    }
  }
  return ranges.sort((a, b) => a[0] - b[0]);
}

/** 第二行按已敲出的长度着色：只有 accent 里的词用强调色 */
function renderLine2(typed: string, full: string, accent?: string[]) {
  if (!accent?.length) return typed;
  const ranges = accentRanges(full, accent);
  const out: ReactNode[] = [];
  let pos = 0;
  ranges.forEach(([start, end], i) => {
    const s = Math.min(start, typed.length);
    const e = Math.min(end, typed.length);
    if (s > pos) out.push(typed.slice(pos, s));
    if (e > s) {
      out.push(
        <span key={i} className="hero-accent">
          {typed.slice(s, e)}
        </span>,
      );
    }
    pos = Math.max(pos, e);
  });
  if (pos < typed.length) out.push(typed.slice(pos));
  return <>{out}</>;
}

function HeroTitle() {
  // SSR / 无 JS / reduced-motion 直接显示完整标题；挂载后切入逐字打字
  const [started, setStarted] = useState(false);
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  // 当前循环到第几句口号（决定第二行哪几个字用强调色）
  const [sloganIdx, setSloganIdx] = useState(0);
  // 整个动画只有一个光标位置：line1 或 line2
  const [caretLine, setCaretLine] = useState<"line1" | "line2">("line1");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStarted(true);
  }, []);

  useEffect(() => {
    if (!started) return;
    let alive = true;
    const timers = new Set<number>();
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const t = window.setTimeout(() => {
          timers.delete(t);
          resolve();
        }, ms);
        timers.add(t);
      });

    (async () => {
      const typeLine = async (
        text: string,
        setter: (v: string) => void,
      ) => {
        for (let i = 1; i <= text.length && alive; i++) {
          setter(text.slice(0, i));
          await sleep(typingPace(text[i - 1]));
        }
      };
      const eraseLine = async (
        text: string,
        setter: (v: string) => void,
        ms: number,
      ) => {
        for (let i = text.length - 1; i >= 0 && alive; i--) {
          setter(text.slice(0, i));
          await sleep(i === 0 ? 0 : ms);
        }
      };

      await sleep(200);

      // 1. 先敲出“明旸信息”，停留后逐字删掉
      await typeLine(BRAND, setLine1);
      if (!alive) return;
      await sleep(1800);
      await eraseLine(BRAND, setLine1, 120);
      if (!alive) return;
      await sleep(320);

      // 2. 各句口号依次打出 → 停留 → 逐字删掉（每句只走一遍）
      const typeSlogan = async (s: Slogan) => {
        await typeLine(s.line1, setLine1);
        if (!alive) return;
        await sleep(650);

        // 光标移到第二行
        setCaretLine("line2");
        await typeLine(s.line2, setLine2);
      };
      const eraseSlogan = async (s: Slogan) => {
        // 先删第二行，再把光标移回第一行删第一行
        await eraseLine(s.line2, setLine2, 70);
        if (!alive) return;
        setCaretLine("line1");
        await eraseLine(s.line1, setLine1, 70);
      };

      for (let idx = 0; idx < SLOGANS.length && alive; idx++) {
        const s = SLOGANS[idx];
        setSloganIdx(idx);

        await typeSlogan(s);
        if (!alive) return;
        await sleep(2200);
        await eraseSlogan(s);
        if (!alive) return;
        await sleep(420);
      }

      // 3. 全部循环一遍后，停在第一句口号（不再删除，循环结束）
      setSloganIdx(0);
      await typeSlogan(SLOGANS[0]);
    })();

    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, [started]);

  const caretClass =
    "inline-block h-[0.78em] w-[0.075em] ml-[0.06em] bg-accent-soft opacity-100 [vertical-align:-0.04em] motion-safe:animate-pulse";

  const first = SLOGANS[0];
  const activeSlogan = started ? SLOGANS[sloganIdx] : first;
  const shownLine1 = started ? line1 : first.line1;
  const shownLine2 = started ? line2 : first.line2;

  return (
    <h1 className="hero-title rise rise-2 font-serifcn font-black leading-[1.18] tracking-[-0.02em]">
      <span className="sr-only">
        {BRAND}。{SLOGANS.map((s) => s.line1 + s.line2).join("。")}
      </span>
      <span aria-hidden="true" className="block min-h-[2.36em]">
        <span className="hero-title-soft block">
          {shownLine1}
          {started && caretLine === "line1" && <span className={caretClass} />}
        </span>
        <span className="block">
          {renderLine2(shownLine2, activeSlogan.line2, activeSlogan.accent)}
          {started && caretLine === "line2" && <span className={caretClass} />}
        </span>
      </span>
    </h1>
  );
}

export default function Hero() {
  useEffect(() => {
    const hero = document.getElementById("top");
    const orbit = hero?.querySelector<SVGElement>(".brand-orbit");
    if (!hero || !orbit) return;
    const motion = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    const move = (event: PointerEvent) => {
      if (!motion.matches) return;
      orbit.style.marginRight = `${(0.5 - event.clientX / window.innerWidth) * 32}px`;
      orbit.style.marginTop = `${(event.clientY / window.innerHeight - 0.5) * 32}px`;
    };
    const reset = () => {
      orbit.style.marginRight = "";
      orbit.style.marginTop = "";
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-clip">
      {/* 环境光 + 精细网格 */}
      <div
        aria-hidden
        className="hero-halo ambient parallax left-[-12vw] top-[-14%] h-[62vh] w-[76vw] bg-accent opacity-[0.13]"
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

        <div className="hero-stage relative">
          <HeroTitle />
          <svg className="brand-orbit" aria-hidden="true" viewBox="80 120 460 430" fill="none" stroke="currentColor">
            <g className="orbit-lace">
              {Array.from({length: 15}, (_,i)=><ellipse key={i} cx="305" cy="335" rx="177" ry="87" transform={`rotate(${12*i} 305 335)`} />)}
            </g>
            <circle cx="305" cy="335" r="194" strokeDasharray="2 6" />
            <circle cx="305" cy="335" r="146" opacity=".35" />
            <path opacity=".45" d="M90 355H515M305 130V540M155 355L455 220 385 458Z" strokeDasharray="4 6" />
            <path className="orbit-wire" strokeWidth="3" d="M385 310Q340 285 305 280Q210 316 155 355Q230 355 285 410L385 458" />
            {[[155,355,15],[305,280,12],[385,310,8],[285,410,11],[385,458,9]].map(([x,y,r]) => (
              <g key={y} style={{ animationDelay: `${y * -7}ms` }}>
                <circle cx={x} cy={y} r={r + 9} />
                <circle cx={x} cy={y} r={r} fill="currentColor" />
              </g>
            ))}
            <path fill="currentColor" d="M455 184Q460 215 491 220Q460 225 455 256Q450 225 419 220Q450 215 455 184Z" />
          </svg>
        </div>

        <div className="rise rise-3 mt-14 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <p className="hero-copy max-w-[34rem] text-base leading-[1.85] text-mute">
            明旸信息专注
            <span className="text-fg">软件供应链安全</span>与
            <span className="text-fg">教育辅助</span>
            两大场景的人工智能产品研发。
          </p>
          <div className="hero-actions flex shrink-0 flex-wrap items-center gap-3">
            <a href="#experience" className="btn btn-primary">
              进入体验室 <span aria-hidden>→</span>
            </a>
            <a href="#contact" className="btn btn-ghost">
              联系我们
            </a>
          </div>
        </div>
      </div>

      <div className="rise rise-4 relative mx-auto w-full max-w-[1440px] px-6 pb-16 sm:pb-9 lg:px-12">
        <div className="hero-index flex items-center gap-6 border-t border-line pt-5 font-mono text-[12px] tracking-[0.08em] text-dim">
          <a href="/monitus">01　墨鉴 ↗</a>
          <a href="/xueqiao">02　学桥 ↗</a>
          <a href="/tech" className="hidden sm:inline">03　工程手记 ↗</a>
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
