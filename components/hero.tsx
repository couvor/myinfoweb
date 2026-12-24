"use client";

import { useEffect, useState } from "react";

const BRAND = "明旸信息";
const LINE_ONE = "以技术连接未来，";
const LINE_TWO = "用智能创造价值";

/** 模拟人手敲击：汉字约 150ms，标点后稍长，叠加极小的确定性抖动 */
function typingPace(char: string) {
  const jitter = ((char.codePointAt(0) ?? 0) % 3) * 8 - 8;
  if (char === "，" || char === ",") return 460;
  if (char === "。" || char === "！" || char === "？") return 520;
  return 150 + jitter;
}

/** 第二行按已敲出的长度着色：只有“智能”用强调色 */
function renderLineTwo(text: string) {
  const head = text.slice(0, 1);
  const accent = text.slice(1, 3);
  const tail = text.slice(3);
  return (
    <>
      {head}
      {accent && <span className="hero-accent">{accent}</span>}
      {tail}
    </>
  );
}

function HeroTitle() {
  // SSR / 无 JS / reduced-motion 直接显示完整标题；挂载后切入逐字打字
  const [started, setStarted] = useState(false);
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  // 整个动画只有一个光标的位置：line1 → line2 → 结束淡出（仍留在 line2）
  const [caretLine, setCaretLine] = useState<"line1" | "line2">("line1");
  const [caretVisible, setCaretVisible] = useState(true);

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
      await sleep(200);

      // 1. 先敲出“明旸信息”
      for (let i = 1; i <= BRAND.length && alive; i++) {
        setLine1(BRAND.slice(0, i));
        await sleep(typingPace(BRAND[i - 1]));
      }
      if (!alive) return;
      await sleep(1800);

      // 2. 逐字删掉“明旸信息”
      for (let i = BRAND.length - 1; i >= 0 && alive; i--) {
        setLine1(BRAND.slice(0, i));
        await sleep(i === 0 ? 0 : 120);
      }
      if (!alive) return;
      await sleep(320);

      // 3. 敲第一行 slogan
      for (let i = 1; i <= LINE_ONE.length && alive; i++) {
        setLine1(LINE_ONE.slice(0, i));
        await sleep(typingPace(LINE_ONE[i - 1]));
      }
      if (!alive) return;
      await sleep(650);

      // 4. 光标移到第二行，敲第二行 slogan
      setCaretLine("line2");
      for (let i = 1; i <= LINE_TWO.length && alive; i++) {
        setLine2(LINE_TWO.slice(0, i));
        await sleep(typingPace(LINE_TWO[i - 1]));
      }
      if (!alive) return;
      await sleep(180);

      // 5. 光标淡出
      setCaretVisible(false);
    })();

    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, [started]);

  // 隐藏时摘掉 animate-pulse，否则 pulse 的关键帧会盖掉 opacity-0，光标不会淡出
  const caretClass = `inline-block h-[0.78em] w-[0.075em] ml-[0.06em] bg-accent-soft transition-opacity duration-300 [vertical-align:-0.04em] ${
    caretVisible ? "opacity-100 motion-safe:animate-pulse" : "opacity-0"
  }`;

  const shownLine1 = started ? line1 : LINE_ONE;
  const shownLine2 = started ? line2 : LINE_TWO;

  return (
    <h1 className="hero-title rise rise-2 font-serifcn text-[clamp(2.45rem,8.6vw,8rem)] font-black leading-[1.18] tracking-[-0.02em]">
      <span className="sr-only">
        {LINE_ONE}
        {LINE_TWO}
      </span>
      <span aria-hidden="true" className="block min-h-[2.36em]">
        <span className="hero-title-soft block">
          {shownLine1}
          {started && caretLine === "line1" && <span className={caretClass} />}
        </span>
        <span className="block">
          {renderLineTwo(shownLine2)}
          {started && caretLine === "line2" && <span className={caretClass} />}
        </span>
      </span>
    </h1>
  );
}

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-svh flex-col overflow-hidden">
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
          <span>XI&rsquo;AN MINGYANG INFORMATION TECHNOLOGY CO., LTD.</span>
        </div>

        <HeroTitle />

        <div className="rise rise-3 mt-14 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[30rem] text-[15px] leading-[2] text-mute">
            明旸信息专注
            <span className="text-fg">软件供应链安全</span>与
            <span className="text-fg">教育辅助</span>
            两大场景的人工智能产品研发。
          </p>
          <div className="flex flex-wrap items-center gap-4">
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
            SCROLL
            <span className="relative h-9 w-px overflow-hidden bg-line-strong">
              <span className="cue-line absolute inset-0 bg-accent-soft" />
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
