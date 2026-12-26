"use client";

import { useEffect, useRef, useState } from "react";
import TerminalDemo from "@/components/terminal-demo";
import LangIcons from "@/components/tech-icons";

const monitus = {
  marker: "02·A",
  field: "PRODUCT / SECURITY",
  ghost: "01",
  desc: "面向软件供应链的安全检测工具。检测分两层：静态规则负责确定性检查，每一条结论都可以解释；语义层面的问题交给运行在华为昇腾 NPU 上的微调 Qwen 模型。检测范围包括依赖漏洞、许可证合规、SBOM、恶意代码和项目安全态势，提供 CLI 与 Web API 两种入口，可接入开发、构建或发布环节。",
  langs: ["PYTHON", "JAVASCRIPT / TS", "JAVA", "GO", "RUST"],
  caps: [
    {
      t: "依赖漏洞检测",
      d: "解析依赖清单与锁文件，对照 OSV、NVD 判断受影响的版本区间；命中已知 CVE 时给出可用的修复版本。",
    },
    {
      t: "许可证合规",
      d: "递归检查直接与间接依赖的许可证，按允许、警告、禁止分级，在引入前标出冲突条款与传染性风险。",
    },
    {
      t: "SBOM 生成",
      d: "支持导出 CycloneDX 1.5 与 SPDX 2.3 两种物料清单，包含组件、版本及依赖关系，可直接用于下游合规审查。",
    },
    {
      t: "AI 恶意代码检测",
      d: "先用启发式规则筛选，再由模型复核可疑代码，覆盖后门、挖矿、窃密、代码混淆、反弹 Shell 等行为。",
    },
    {
      t: "安全态势评估",
      d: "依据依赖健康度、维护者信任、更新频率、代码质量、安全实践与历史安全事件六个维度评分，给出 A 至 F 评级。",
    },
    {
      t: "多入口交付",
      d: "CLI 与 Web API 均可输出报告，支持 JSON、HTML、Markdown、SARIF 格式；退出码随严重级别变化，接入 CI/CD 或代码扫描平台无需额外适配。",
    },
  ],
};

const xueqiao = {
  marker: "02·B",
  field: "PRODUCT / EDUCATION",
  ghost: "02",
  desc: "面向家教场景的微信小程序。按课次记录出勤、授课内容、作业与课堂表现，生成点评发送给家长，长期积累为持续的学员档案。不改变老师原有的上课方式，课后补录即可。",
  roles: [
    {
      name: "家教老师",
      en: "TEACHER",
      d: "按课次记录课堂、生成点评、跟进作业",
    },
    {
      name: "学生",
      en: "STUDENT",
      d: "查看课程计划与薄弱知识点，完成作业",
    },
    {
      name: "家长",
      en: "PARENT",
      d: "接收课堂反馈，按阶段了解学习进度",
    },
    {
      name: "家教工作室",
      en: "STUDIO",
      d: "统一查看教师、学员与课时情况",
    },
  ],
  caps: [
    {
      t: "学员档案",
      d: "基础信息、学习目标、薄弱知识点与课程计划统一归档，上课前可以确认上次讲到的位置。",
    },
    {
      t: "课堂记录",
      d: "按课次记录出勤、授课内容、课堂表现与本次作业，形成连续的授课记录。",
    },
    {
      t: "学习点评",
      d: "按学科和场景提供点评模板，结合当次课堂记录生成点评，老师可修改后发送。",
    },
    {
      t: "作业跟进",
      d: "记录作业内容与完成情况，布置、检查、复习对应到具体课次，未完成的作业可以查到。",
    },
    {
      t: "家长反馈",
      d: "按阶段汇总课堂记录，生成给家长看的反馈，包含学习内容、学生表现与后续安排。",
    },
    {
      t: "学习看板",
      d: "统计课时、作业完成度与薄弱知识点的变化，按阶段查看学习进度，作为与家长沟通的依据。",
    },
  ],
};

// 仅作功能示意，不使用实际学员数据。
const studyLabels = [
  ["基础信息", "学习目标", "课程计划"],
  ["出勤", "授课内容", "课堂表现"],
  ["学科", "点评模板", "课堂记录"],
  ["布置作业", "检查作业", "复习"],
  ["学习内容", "学生表现", "后续安排"],
  ["课时", "作业完成度", "薄弱知识点"],
];

function ProductDemo({ education = false }: { education?: boolean }) {
  const caps = education ? xueqiao.caps : monitus.caps;
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll(".row-item"));
    const update = () => {
      const bounds = root.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      const mid = window.innerHeight * .5;
      const i = rows.findIndex(row => row.getBoundingClientRect().bottom > mid);
      setActive(i < 0 ? rows.length - 1 : i);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="product-demo" ref={container}>
      <div className={education ? "demo-view lg:order-last" : "demo-view"}>
        {education ? (
          <div className="phone-stage bg-grid" aria-hidden="true">
            <div className="study-phone">
              <div className="flex items-center justify-between text-sm">学桥 <span>··· ｜ ◎</span></div>
              <div key={active} className="study-screen">
                <p className="mb-3 font-mono text-xs text-accent-soft">0{active + 1} / 06</p>
                <strong className="font-serifcn text-2xl">{caps[active].t}</strong>
                <div className="study-chart">
                  {[4, 7, 5, 8, 6, 9, 7].map((v, i) => (
                    <i key={i} style={{ height: (30 + (v * 7 + active * 13) % 70) + "%" }} />
                  ))}
                </div>
                {studyLabels[active].map(item => (
                  <p className="border-t border-line py-2 text-sm text-mute" key={item}>{item}</p>
                ))}
              </div>
            </div>
            <span className="text-xs tracking-widest text-dim">界面示意</span>
          </div>
        ) : <TerminalDemo active={active} />}
        <div className="demo-progress" aria-hidden="true">
          <span>0{active + 1} / 06</span>
          <span>{caps[active].t}</span>
          <div><i style={{ width: ((active + 1) / caps.length) * 100 + "%" }} /></div>
        </div>
      </div>
      <CapabilityRows caps={caps} active={active} />
    </div>
  );
}

function CapabilityRows({ caps, active }: { active: number; caps: { t: string; d: string }[] }) {
  return (
    <ul>
      {caps.map((c, i) => (
        <li
          key={c.t}
          data-active={active === i}
          className="row-item group border-t border-line py-6 last:border-b"
        >
          <div className="flex items-baseline gap-6">
            <span className="row-index font-mono text-[12px]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h4 className="font-serifcn text-[17px] font-semibold tracking-wide text-fg">
                {c.t}
              </h4>
              <p className="mt-1.5 max-w-[54ch] text-[15px] leading-[1.9] text-mute">
                {c.d}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ChapterHeader({
  marker,
  field,
  ghost,
  title,
  subtitle,
}: {
  marker: string;
  field: string;
  ghost: string;
  title: React.ReactNode;
  subtitle: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-8 border-b border-line pb-10">
      <div>
        <div className="mb-8 font-mono text-[12px] tracking-[0.32em] text-dim">
          <span className="text-accent-soft">{marker}</span>
          <span className="mx-4 inline-block h-px w-10 translate-y-[-3px] bg-line-strong" />
        </div>
        {title}
        <p className="mt-4 font-serifcn text-lg tracking-wide text-mute">
          {subtitle}
        </p>
      </div>
      <div
        aria-hidden
        className="text-outline hidden select-none font-serif text-[9rem] italic leading-none lg:block"
      >
        {ghost}
      </div>
    </div>
  );
}

export default function Chapters() {
  return (
    <section id="products" aria-label="产品线" className="relative">
      <div className="mx-auto max-w-[1320px] px-6 lg:px-12">
        {/* ——— Monitus ——— */}
        <div className="section-fade pb-32 lg:pb-44">
          <ChapterHeader
            marker={monitus.marker}
            field={monitus.field}
            ghost={monitus.ghost}
            title={
              <h3 className="font-serif text-[clamp(3.4rem,8vw,7rem)] italic leading-[0.95] text-fg">
                Monitus
              </h3>
            }
            subtitle="软件供应链安全检测工具"
          />

          <div className="mt-7 flex items-start gap-x-4 font-mono text-[11.5px] tracking-[0.22em] text-dim">
            <span className="mt-[2px] shrink-0 border-l border-line-strong pl-3">
              MIT LICENSE
            </span>
            <p className="max-w-[58ch] font-sans text-[13px] leading-[1.95] tracking-normal text-mute">
              Monitus 以 MIT 协议开源：自由使用、修改和商用，保留版权与许可声明即可。
            </p>
          </div>

          <div className="product-intro">
              <p className="text-[14.5px] leading-[2.05] text-mute">
                {monitus.desc}
              </p>
              <div className="language-strip font-mono text-[11.5px] leading-[2.4] tracking-[0.22em] text-dim">
                {monitus.langs.map((l) => (
                  <div
                    key={l}
                    className="flex items-center gap-2.5 border-b border-line py-1"
                  >
                    <LangIcons lang={l} />
                    <span>{l}</span>
                  </div>
                ))}
              </div>
              <a
                href="https://github.com/xamyinfo/monitus"
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                GITHUB <span aria-hidden>↗</span>
              </a>
          </div>
          <ProductDemo />
        </div>

        {/* ——— 学桥（镜像布局）——— */}
        <div className="section-fade pb-32 lg:pb-44">
          <ChapterHeader
            marker={xueqiao.marker}
            field={xueqiao.field}
            ghost={xueqiao.ghost}
            title={
              <h3 className="font-serifcn text-[clamp(3rem,7.4vw,6.5rem)] font-black leading-[1.05] text-fg">
                学桥
              </h3>
            }
            subtitle="家教辅助微信小程序"
          />

          <div className="product-intro">
              <p className="text-[14.5px] leading-[2.05] text-mute">
                {xueqiao.desc}
              </p>
              <div className="role-list">
                <div className="flex items-baseline justify-between border-b border-line-strong pb-3 font-mono text-[11px] tracking-[0.26em] text-dim">
                  <span>使用角色 —</span>
                  <span className="text-accent-soft">
                    {String(xueqiao.roles.length).padStart(2, "0")}
                  </span>
                </div>
                <ul>
                  {xueqiao.roles.map((r, i) => (
                    <li key={r.name} className="group border-b border-line">
                      <div className="flex items-baseline gap-4 py-4">
                        <span className="w-5 shrink-0 font-mono text-[11px] tracking-[0.1em] text-dim transition-colors duration-300 group-hover:text-accent-soft">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-serifcn text-[16px] font-semibold tracking-wide text-fg">
                              {r.name}
                            </span>
                          </div>
                          <p className="mt-1 text-[12.5px] leading-[1.8] text-mute">
                            {r.d}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="font-mono text-[12px] tracking-[0.2em] text-dim">
                微信内搜索「<span className="text-accent-soft">学桥</span>」
              </p>
          </div>
          <ProductDemo education />
        </div>
      </div>
    </section>
  );
}
