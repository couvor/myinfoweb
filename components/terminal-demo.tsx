"use client";

// Monitus 命令行演示：命令与每一行输出都逐字快速打出，而非整行弹出。
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const CMD = "scg scan ./project";
type Seg = { text: string; cls?: string };
const LINES: Seg[][] = [
  [{ text: "解析依赖清单 · 128 个依赖包 · 规则 + AI 双引擎", cls: "t-mute" }],
  [
    { text: "CRITICAL ", cls: "badge badge-critical" },
    { text: "log4j-core@2.14.1 ", cls: "t-strong" },
    { text: "CVE-2021-44228 → 升级至 2.17.1", cls: "t-mute" },
  ],
  [
    { text: "HIGH ", cls: "badge badge-high" },
    { text: "lodash@4.17.20 ", cls: "t-strong" },
    { text: "CVE-2021-23337 → 升级至 4.17.21", cls: "t-mute" },
  ],
  [
    { text: "PASS ", cls: "badge badge-pass" },
    { text: "许可证合规 · 允许 121 · 警告 7 · 禁止 0", cls: "t-mute" },
  ],
  [
    { text: "✓ ", cls: "t-ok" },
    { text: "SBOM 已生成 CycloneDX 1.5 · SPDX 2.3", cls: "t-mute" },
  ],
  [
    { text: "✓ ", cls: "t-ok" },
    { text: "AI 恶意代码检测 未发现后门 / 挖矿 / 窃密行为", cls: "t-mute" },
  ],
  [
    { text: "安全态势评级 ", cls: "t-strong" },
    { text: "B ", cls: "badge badge-rate" },
    { text: "六维评分 · 报告已导出 SARIF", cls: "t-mute" },
  ],
];
const lineText = (i: number) => LINES[i].map((s) => s.text).join("");
const outputGroups = [5, 0, 0, 1, 2, 3, 4];
const useIsoLayoutEffect =
  typeof document !== "undefined" ? useLayoutEffect : useEffect;

function renderLine(i: number, chars: number) {
  let left = chars;
  return LINES[i].map((seg, j) => {
    const take = Math.max(0, Math.min(seg.text.length, left));
    left -= seg.text.length;
    return (
      <span key={j} className={seg.cls}>
        {seg.text.slice(0, take)}
      </span>
    );
  });
}

export default function TerminalDemo({ active }: { active?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(CMD.length);
  const [lineChars, setLineChars] = useState<number[]>(LINES.map((_, i) => lineText(i).length));
  const [done, setDone] = useState(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setDone(false);
    setTyped(0);
    setLineChars(LINES.map(() => 0));
    const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
    const typeLine = (i: number, n: number) => {
      setLineChars((prev) => prev.map((v, j) => (j === i ? n : v)));
      if (n < lineText(i).length) later(() => typeLine(i, n + 2), 17);
      else if (i + 1 < LINES.length) later(() => typeLine(i + 1, 0), 90);
      else later(() => setDone(true), 250);
    };
    const typeCmd = (n: number) => {
      setTyped(n);
      if (n < CMD.length) later(() => typeCmd(n + 1), 42);
      else later(() => typeLine(0, 0), 220);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          typeCmd(1);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  // Keep the highlighted output inside the terminal, without shifting the page.
  useEffect(() => {
    const body = ref.current?.querySelector<HTMLElement>(".terminal-body");
    if (!body) return;
    const highlighted = Array.from(body.querySelectorAll<HTMLElement>('[data-highlight="true"]'));
    const target = done ? highlighted.find(line => line.textContent?.trim()) : body.querySelector<HTMLElement>(".terminal-cursor");
    if (!target) return;
    const panel = body.getBoundingClientRect();
    const line = target.getBoundingClientRect();
    if (line.bottom > panel.bottom - 8) body.scrollTop += line.bottom - panel.bottom + 12;
    else if (line.top < panel.top + 8) body.scrollTop -= panel.top - line.top + 12;
  }, [active, done, typed, lineChars]);

  const currentLine = lineChars.findIndex((n, i) => n < lineText(i).length);
  return (
    <div ref={ref} className="terminal mt-10" data-typing={!done} aria-label="Monitus scg scan 命令行输出示意">
      <div className="terminal-bar">
        <span className="terminal-dot terminal-dot-r" aria-hidden />
        <span className="terminal-dot terminal-dot-y" aria-hidden />
        <span className="terminal-dot terminal-dot-g" aria-hidden />
        <span className="terminal-title">MONITUS — SCG CLI</span>
      </div>
      <div className="terminal-body scene-panel-scroll">
        <p className="terminal-line">
          <span className="t-prompt">$</span>{" "}
          <span className="t-cmd">{CMD.slice(0, typed)}</span>
          {!done && typed < CMD.length && <span className="terminal-cursor" aria-hidden />}
        </p>
        {LINES.map((_, i) => (
          <p key={i} data-highlight={outputGroups[i] === active} className="terminal-line">
            {renderLine(i, lineChars[i])}
            {!done && i === currentLine && typed >= CMD.length && (
              <span className="terminal-cursor" aria-hidden />
            )}
          </p>
        ))}
        <p className="terminal-line">
          <span className="t-prompt">$</span>
          {done && <span className="terminal-cursor" aria-hidden />}
        </p>
      </div>
    </div>
  );
}
