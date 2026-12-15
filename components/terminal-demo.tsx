// Monitus 章节的命令行演示窗：常暗终端（配色取自暗色 token 色阶，亮暗主题下观感一致），
// 语义色仅用于 CRITICAL / HIGH / PASS 徽标与 ✓，品牌蓝承担提示符与评级
function Badge({
  tone,
  children,
}: {
  tone: "critical" | "high" | "pass" | "rate";
  children: React.ReactNode;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export default function TerminalDemo() {
  return (
    <div
      className="terminal reveal mt-10"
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
          <span className="t-cmd">scg scan ./project</span>
        </p>
        <p className="terminal-line t-mute">
          解析依赖清单 · 128 个依赖包 · 规则 + AI 双引擎
        </p>

        <p className="terminal-line">
          <Badge tone="critical">CRITICAL</Badge>{" "}
          <span className="t-strong">log4j-core@2.14.1</span>{" "}
          <span className="t-mute">CVE-2021-44228</span>{" "}
          <span className="t-mute">→ 升级至 2.17.1</span>
        </p>
        <p className="terminal-line">
          <Badge tone="high">HIGH</Badge>{" "}
          <span className="t-strong">lodash@4.17.20</span>{" "}
          <span className="t-mute">CVE-2021-23337</span>{" "}
          <span className="t-mute">→ 升级至 4.17.21</span>
        </p>
        <p className="terminal-line">
          <Badge tone="pass">PASS</Badge>{" "}
          <span className="t-mute">
            许可证合规 · 允许 121 · 警告 7 · 禁止 0
          </span>
        </p>

        <p className="terminal-line">
          <span className="t-ok">✓</span>{" "}
          <span className="t-mute">
            SBOM 已生成 <span className="t-strong">CycloneDX 1.5</span> ·{" "}
            <span className="t-strong">SPDX 2.3</span>
          </span>
        </p>
        <p className="terminal-line">
          <span className="t-ok">✓</span>{" "}
          <span className="t-mute">
            AI 恶意代码检测 未发现后门 / 挖矿 / 窃密行为
          </span>
        </p>

        <p className="terminal-line">
          <span className="t-strong">安全态势评级</span>{" "}
          <Badge tone="rate">B</Badge>{" "}
          <span className="t-mute">六维评分 · 报告已导出 SARIF</span>
        </p>

        <p className="terminal-line">
          <span className="t-prompt">$</span>
          <span className="terminal-cursor" aria-hidden />
        </p>
      </div>
    </div>
  );
}
