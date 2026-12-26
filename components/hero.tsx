"use client";

import { PaintedLogo, PaintedTitle } from "./painted-brand";
import OilPaint from "./oil-paint";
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

const alphabet = BRAND + SLOGANS.map(s=>s.line1+s.line2).join("");

function HeroTitle() {
  // 首帧与静态 HTML 使用相同的完整标题，停留后从第二行开始回删。
  const [started, setStarted] = useState(false);
  const [line1, setLine1] = useState(SLOGANS[0].line1);
  const [line2, setLine2] = useState(SLOGANS[0].line2);
  // 当前循环到第几句口号（决定第二行哪几个字用强调色）
  const [sloganIdx, setSloganIdx] = useState(0);
  // 整个动画只有一个光标位置：line1 或 line2
  const [caretLine, setCaretLine] = useState<"line1" | "line2">("line2");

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

      await sleep(2700);
      if (!alive) return;
      await eraseSlogan(SLOGANS[0]);
      if (!alive) return;
      await typeLine(BRAND, setLine1);
      if (!alive) return;
      await sleep(1800);
      await eraseLine(BRAND, setLine1, 120);
      if (!alive) return;

      for (let idx = 1; idx < SLOGANS.length && alive; idx++) {
        const s = SLOGANS[idx];
        setSloganIdx(idx);

        await typeSlogan(s);
        if (!alive) return;
        await sleep(2200);
        await eraseSlogan(s);
        if (!alive) return;
        await sleep(140);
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
    <h1 className="hero-title font-serifcn font-black leading-[1.18] tracking-[-0.02em]">
      <span className="sr-only">
        {BRAND}。{SLOGANS.map((s) => s.line1 + s.line2).join("。")}
      </span>
      <PaintedTitle alphabet={alphabet} copy={{
        first:shownLine1, second:shownLine2,
        accents:accentRanges(activeSlogan.line2,activeSlogan.accent ?? []),
        caret:started ? (caretLine === "line1" ? 0 : 1) : -1,
      }}/>
      <span aria-hidden="true" className="title-fallback block min-h-[2.36em]">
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
    const orbit = hero?.querySelector<HTMLCanvasElement>(".brand-orbit");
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
      <OilPaint motif="tide"/>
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

      <div className="hero-content relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 pb-20 pt-28 md:pb-28 md:pt-24 lg:px-12">
        <div className="hero-stage relative mt-12 md:mt-4">
          <HeroTitle />
          <OilPaint motif="orbit"/>
          <PaintedLogo />
        </div>

        <div className="mt-14 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <p className="hero-copy min-w-0 max-w-[34rem] text-[20px] leading-[1.75] text-mute">
            <span className="block font-medium text-fg">西安明旸信息技术有限公司</span>
            <span className="block">专注<span className="text-fg">软件供应链安全</span>与<span className="text-fg">教育辅助</span>的</span>
            <span className="block font-medium text-accent-soft">定制化人工智能产品研发。</span>
          </p>
          <div className="hero-actions flex shrink-0 flex-wrap items-center gap-3">
            <a href="#about" className="btn btn-primary">
              了解明旸
            </a>
            <a href="#contact" className="btn btn-ghost">
              联系我们
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
