"use client";

import { useScrollScene } from "./use-scroll-scene";
import type { CSSProperties } from "react";

const steps = [
  {
    name: "入口", title: "从项目目录开始",
    detail: "开发者用 scg 命令行指定项目目录，或通过 REST API 发起任务。两种入口共用后续的扫描流程。",
    sample: "scg scan ./project", tools: "Typer  /  FastAPI",
  },
  {
    name: "编排", title: "把检查分给不同模块",
    detail: "编排器安排各项扫描任务。可以并行的检查分别执行，结果返回后再去重、按严重程度筛选，避免同一条发现反复出现在报告里。",
    sample: "依赖　·　许可证　·　物料清单", tools: "ScanOrchestrator",
  },
  {
    name: "解析", title: "沿着依赖找到来源",
    detail: "Python 的 requirements.txt 和前端的 package-lock.json 写法不同。解析器将包名、版本和引入关系整理成依赖图，让扫描器能追溯一个间接依赖来自哪个上游组件。",
    sample: "项目 → 直接依赖 → 间接依赖", tools: "Dependency Graph  /  OSV  /  NVD",
  },
  {
    name: "推理", title: "把可疑片段放回上下文",
    detail: "规则先标记需要检查的代码。启用模型时，推理层把相关片段连同前后的调用交给微调后的千问模型，帮助开发者判断哪些行为值得进一步核查。",
    sample: "规则初筛 → 语义复核", tools: "Qwen  /  Ascend NPU  /  MindSpore",
  },
  {
    name: "报告", title: "为不同读者输出结果",
    detail: "开发者可以用 HTML 或 Markdown 阅读检查结果，自动化流程可以读取 JSON，代码扫描平台可以接收 SARIF。交付时还可附上软件物料清单，让接收方核对组件和版本。",
    sample: "JSON　HTML　Markdown　SARIF", tools: "CycloneDX 1.5  /  SPDX 2.3",
  },
];

export default function ScanJourney() {
  const scene = useScrollScene(steps.length);
  const { index, select } = scene;
  const current = steps[index];
  return (
    <div ref={scene.track} className="scroll-scene scan-scene" data-enhanced={scene.enabled} data-running={scene.running}
      style={{ "--scene-count": steps.length } as CSSProperties}>
    <div ref={scene.pin} className="scroll-scene-pin scan-journey" data-running={scene.running} role="group" aria-label="墨鉴五层架构演示">
      <div className="scan-head">
        <h3>一次扫描的五个环节</h3>
        <div className="scene-toolbar"><span className="scan-hint">{scene.enabled ? "滑动查看" : "自由浏览 · 点击切换环节"} · {index + 1} / 5</span>
          <button type="button" onClick={scene.skip}>继续浏览 ↓</button></div>
      </div>
      <div className="scan-layout">
        <svg className="scan-map" aria-hidden="true" viewBox="0 0 440 320" fill="none" stroke="currentColor">
          <g opacity=".25" strokeDasharray="2 5">
            <circle cx="220" cy="160" r="148" /><circle cx="220" cy="160" r="112" />
            <path d="M0 160H440M220 0V320M0 50H440M0 270H440"/>
          </g>
          {[0,1,2,3,4].map(i => (
            <g key={i} className="scan-plane" data-lit={i === index} transform={`translate(220 ${82 + i * 39})`}>
              <path className="plane-face" d="M-146 0 0-57 146 0 0 57Z"/>
              <path fill="url(#pigment)" stroke="none" opacity=".42" d="M-146 0 0-57 146 0 0 57Z"/>
              <path opacity=".52" d="M-98 0 0-38 98 0 0 38ZM-49-19 49 19M49-19-49 19"/>
              <path className="plane-light" strokeWidth="3" d="M-146 0 0 57 146 0"/>
              <circle cx="-146" cy="0" r="4" fill="currentColor" />
              <path d="M146 0h25" /><text x="181" y="5" fill="currentColor" stroke="none">0{i+1}</text>
            </g>
          ))}
        </svg>
        <div key={index} className="scan-copy scene-panel-scroll" aria-live="polite">
          <small>0{index + 1} / 05　{current.name}层</small>
          <h4>{current.title}</h4>
          <p>{current.detail}</p>
          <div>{current.sample}</div>
          <small>{current.tools}</small>
        </div>
      </div>
      <div className="scan-steps">
        {steps.map((step,i) => (
          <button key={step.name} type="button" aria-pressed={i === index}
            onClick={() => select(i)}>
            {step.name}<span>层</span>
          </button>
        ))}
      </div>
    </div>
    </div>
  );
}
