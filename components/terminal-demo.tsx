"use client";

// Monitus 章节的命令行演示窗：滚动到可视区时自动输入命令、逐行弹出检测结果。
// 深浅两套配色（变量挂 .terminal，:root.dark 覆盖）；prefers-reduced-motion 直接整块呈现。
// SSR 输出完整内容（静态导出里可见），水合后在绘制前「武装」成待播放状态，不会闪一下。
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const CMD = "scg scan ./project";

function Badge({
  tone,
  children,
}: {
  tone: "critical" | "high" | "pass" | "rate";
  children: React.ReactNode;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

// 命令输出之外的行，按顺序逐条弹出
const LINES: React.ReactNode[] = [
  <span key="meta" className="t-mute">
    解析依赖清单 · 128 个依赖包 · 规则 + AI 双引擎
  </span>,
  <span key="c1">
    <Badge tone="critical">CRITICAL</Badge>{" "}
    <span className="t-strong">log4j-core@2.14.1</span>{" "}
    <span className="t-mute">CVE-2021-44228</span>{" "}
    <span className="t-mute">→ 升级至 2.17.1</span>
  </span>,
  <span key="c2">
    <Badge tone="high">HIGH</Badge>{" "}
    <span className="t-strong">lodash@4.17.20</span>{" "}
    <span className="t-mute">CVE-2021-23337</span>{" "}
    <span className="t-mute">→ 升级至 4.17.21</span>
  </span>,
  <span key="p1">
    <Badge tone="pass">PASS</Badge>{" "}
    <span className="t-mute">许可证合规 · 允许 121 · 警告 7 · 禁止 0</span>
  </span>,
  <span key="s1">
    <span className="t-ok">✓</span>{" "}
    <span className="t-mute">
      SBOM 已生成 <span className="t-strong">CycloneDX 1.5</span> ·{" "}
      <span className="t-strong">SPDX 2.3</span>
    </span>
  </span>,
  <span key="s2">
    <span className="t-ok">✓</span>{" "}
    <span className="t-mute">AI 恶意代码检测 未发现后门 / 挖矿 / 窃密行为</span>
  </span>,
  <span key="r1">
    <span className="t-strong">安全态势评级</span> <Badge tone="rate">B</Badge>{" "}
    <span className="t-mute">六维评分 · 报告已导出 SARIF</span>
  </span>,
];

type Phase = "idle" | "typing" | "printing" | "done";

// 服务端用 useEffect 占位，客户端用 useLayoutEffect 在绘制前武装，避免整块内容闪现
const useIsoLayoutEffect =
  typeof document !== "undefined" ? useLayoutEffect : useEffect;

// 每项能力对应的示例输出（漏洞检测包含两行，多入口交付对应命令行）。
const outputGroups = [5, 0, 0, 1, 2, 3, 4];

export default function TerminalDemo({ active }: { active?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState(CMD.length);
  const [shown, setShown] = useState(LINES.length);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 尊重减弱动态偏好 / 不支持观察器时：保持 SSR 的完整呈现，不播动画
    if (reduce || !el || typeof IntersectionObserver === "undefined") return;

    const later = (fn: () => void, ms: number) => {
      timers.current.push(setTimeout(fn, ms));
    };

    // 武装：清空命令、藏起结果行，等待滚动触发
    setPhase("typing");
    setTyped(0);
    setShown(0);

    const printLine = (n: number) => {
      setShown(n + 1);
      if (n + 1 < LINES.length) later(() => printLine(n + 1), 300);
      else later(() => setPhase("done"), 400);
    };

    const typeTick = (i: number) => {
      setTyped(i);
      if (i < CMD.length) later(() => typeTick(i + 1), 42);
      else
        later(() => {
          setPhase("printing");
          printLine(0);
        }, 380);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          typeTick(1);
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

  const shownLine = (i: number) => phase === "idle" || phase === "done" || shown > i;
  const cmdText = phase === "typing" ? CMD.slice(0, typed) : CMD;
  const cmdCursor = phase === "typing" || phase === "printing";

  return (
    <div
      ref={ref}
      className="terminal mt-10"
      aria-label="Monitus scg scan 命令行输出示意"
    >
      {/* 窗口条：交通灯 + 标题 */}
      <div className="terminal-bar">
        <span className="terminal-dot terminal-dot-r" aria-hidden />
        <span className="terminal-dot terminal-dot-y" aria-hidden />
        <span className="terminal-dot terminal-dot-g" aria-hidden />
        <span className="terminal-title">MONITUS — SCG CLI</span>
      </div>

      <div className="terminal-body">
        <p className="terminal-line">
          <span className="t-prompt">$</span>{" "}
          <span className="t-cmd">{cmdText}</span>
          {cmdCursor && <span className="terminal-cursor" aria-hidden />}
        </p>

        {LINES.map((node, i) => (
          <p
            key={i}
            data-highlight={outputGroups[i] === active}
            className={`terminal-line${shownLine(i) ? "" : " t-hide"}`}
          >
            {node}
          </p>
        ))}

        <p
          className={`terminal-line${
            phase === "idle" || phase === "done" ? "" : " t-hide"
          }`}
        >
          <span className="t-prompt">$</span>
          {phase === "idle" || phase === "done" ? (
            <span className="terminal-cursor" aria-hidden />
          ) : null}
        </p>
      </div>
    </div>
  );
}
