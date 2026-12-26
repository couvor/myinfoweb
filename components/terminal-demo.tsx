"use client";

import { useLayoutEffect, useRef } from "react";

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
const outputGroups = [5, 0, 0, 1, 2, 3, 4];

export default function TerminalDemo({ active }: { active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  // The pinned step owns the report. Align the highlight before the next paint.
  useLayoutEffect(() => {
    const body = ref.current;
    const target = body?.querySelector<HTMLElement>('[data-highlight="true"]');
    if (!body || !target) return;
    const panel = body.getBoundingClientRect();
    const line = target.getBoundingClientRect();
    if (line.bottom > panel.bottom - 8) body.scrollTop += line.bottom - panel.bottom + 12;
    else if (line.top < panel.top + 8) body.scrollTop -= panel.top - line.top + 12;
  }, [active]);

  return (
    <div className="terminal mt-10" aria-label="Monitus scg scan 命令行输出示意">
      <div className="terminal-bar">
        <span className="terminal-dot terminal-dot-r" aria-hidden />
        <span className="terminal-dot terminal-dot-y" aria-hidden />
        <span className="terminal-dot terminal-dot-g" aria-hidden />
        <span className="terminal-title">MONITUS — SCG CLI</span>
      </div>
      <div ref={ref} className="terminal-body scene-panel-scroll">
        <p className="terminal-line">
          <span className="t-prompt">$</span>{" "}
          <span className="t-cmd">{CMD}</span>
        </p>
        {LINES.map((segments, i) => (
          <p key={i} data-highlight={outputGroups[i] === active} className="terminal-line">
            {segments.map((seg, j) => <span key={j} className={seg.cls}>{seg.text}</span>)}
          </p>
        ))}
        <p className="terminal-line"><span className="t-prompt">$</span></p>
      </div>
    </div>
  );
}
