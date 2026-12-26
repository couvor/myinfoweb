"use client";

import { useEffect, useRef, useState } from "react";
import { Experience } from "./experience";
import StudyPhone from "./study-phone";
import TerminalDemo from "@/components/terminal-demo";
import LangIcons from "@/components/tech-icons";

const monitus = {
  marker: "02·A",
  field: "PRODUCT / SECURITY",
  ghost: "01",
  desc: "发布前，开发团队要确认项目安装了哪些包、哪些版本受已知漏洞影响、哪些许可证需要复核。墨鉴（Monitus）从项目清单和锁文件读出依赖关系，把检查结果整理成可供开发、构建和交付环节使用的报告。",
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
      d: "把组件名称、版本和依赖关系整理成软件物料清单。团队可以随版本交付 CycloneDX 1.5 或 SPDX 2.3 文件，供接收方核对软件组成。",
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
      d: "开发者在本地用命令行查看结果，构建系统可根据退出码决定是否继续发布。通过 Web API，团队也能把同一套检查接入现有平台。",
    },
  ],
};

const xueqiao = {
  marker: "02·B",
  field: "PRODUCT / EDUCATION",
  ghost: "02",
  desc: "一次函数练习答对了九道，剩下的一道错在哪里？在下方示例中，老师把“忽略斜率的负号”记进课堂记录，给学生安排针对性练习。家长能看到孩子已经掌握的内容和待完成的任务，老师也有了下次课的复习起点。",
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
      d: "记下本节课的出勤、授课内容和课堂表现。把“能独立画图”和“容易看错负号”分开记录，便于下次逐项核对。",
    },
    {
      t: "学习点评",
      d: "结合本次练习和课堂记录生成点评。老师可以按学科和场景选用模板，补充具体例子，修改后再发给家长。",
    },
    {
      t: "作业跟进",
      d: "把画图、订正和课后练习拆成独立任务。检查时逐项确认，未完成的作业仍能追溯到布置它的那节课。",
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

function ProductDemo({ education = false }: { education?: boolean }) {
  const caps = education ? xueqiao.caps : monitus.caps;
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const engaged = useRef(false);
  const accum = useRef(0);
  const selectPage = (index: number) => {
    activeRef.current = index;
    setActive(index);
  };

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const STEP = 160;
    const inZone = () => {
      const r = root.getBoundingClientRect();
      return r.top < window.innerHeight * 0.55 && r.bottom > window.innerHeight * 0.45;
    };
    const advance = (delta: number) => {
      accum.current += delta;
      while (Math.abs(accum.current) >= STEP) {
        const dir = accum.current > 0 ? 1 : -1;
        const next = Math.min(caps.length - 1, Math.max(0, activeRef.current + dir));
        if (next === activeRef.current) { accum.current = 0; return false; }
        activeRef.current = next;
        setActive(next);
        accum.current -= dir * STEP;
      }
      return true;
    };
    const canStep = (dir: number) =>
      dir > 0 ? activeRef.current < caps.length - 1 : activeRef.current > 0;
    const onWheel = (e: WheelEvent) => {
      if (!inZone()) { engaged.current = false; return; }
      const dir = Math.sign(e.deltaY);
      if (!dir || !canStep(dir)) { engaged.current = false; return; }
      e.preventDefault();
      if (!engaged.current) {
        engaged.current = true;
        accum.current = 0;
        const top = window.scrollY + root.getBoundingClientRect().top - 96;
        window.scrollTo({ top, behavior: "smooth" });
      }
      advance(e.deltaY);
    };
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null || !inZone()) return;
      const y = e.touches[0].clientY;
      const delta = touchY - y;
      const dir = Math.sign(delta);
      if (!dir || !canStep(dir)) { touchY = y; return; }
      e.preventDefault();
      touchY = y;
      advance(delta * 2.2);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [caps.length]);

  return (
    <div className="product-demo" data-education={education} ref={container}>
      <div className={education ? "demo-view lg:order-last" : "demo-view"}>
        {education ? (
          <StudyPhone active={active} select={selectPage} />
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
        <div id="monitus" className="section-fade product-chapter pb-32 lg:pb-44">
          <ChapterHeader
            marker={monitus.marker}
            field={monitus.field}
            ghost={monitus.ghost}
            title={
              <h3 className="font-serif text-[clamp(3.4rem,8vw,7rem)] italic leading-[0.95] text-fg">
                Monitus
              </h3>
            }
            subtitle="墨鉴 · 开源软件供应链安全检测工具"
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
                查看开源项目 <span aria-hidden>↗</span>
              </a>
          </div>
          <div className="demo-caption">
            <h4>一次扫描，六项检查与交付能力</h4>
            <p>下方为命令行输出示例。<span className="hidden lg:inline">滚动查看各项能力，蓝色高亮标出对应的输出。</span></p>
          </div>
          <ProductDemo />
          <Experience />
        </div>

        {/* ——— 学桥（镜像布局）——— */}
        <div id="xueqiao" className="section-fade product-chapter pb-32 lg:pb-44">
          <ChapterHeader
            marker={xueqiao.marker}
            field={xueqiao.field}
            ghost={xueqiao.ghost}
            title={
              <h3 className="font-serifcn text-[clamp(3rem,7.4vw,6.5rem)] font-black leading-[1.05] text-fg">
                学桥
              </h3>
            }
            subtitle="家教辅助微信小程序 · 从课堂记录到家长反馈"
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
          <div className="demo-caption">
            <h4>跟着小满上一节数学课</h4>
            <p>在「点评」切换语气，到「作业」勾选最后一道练习，再打开「反馈」，看看家长会收到怎样的课后小结。</p>
          </div>
          <ProductDemo education />
          <Experience education />
        </div>
      </div>
    </section>
  );
}
