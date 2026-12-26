"use client";

import OilPaint from "./oil-paint";
import { useEffect, useRef, useState } from "react";
import { Experience } from "./experience";
import StudyPhone from "./study-phone";
import TerminalDemo from "@/components/terminal-demo";
import LangIcons from "@/components/tech-icons";
import MonitusVisual from "./monitus-visual";

const monitus = {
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
  const locked = useRef(false);
  const lastStepAt = useRef(0);
  const accum = useRef(0);
  const selectPage = (index: number) => {
    activeRef.current = index;
    setActive(index);
  };

  // 滑动步进：滑到演示区先停住对齐，之后每次滑动只推进演示一步，
  // 页面整体不动；走完最后一步再滑才放行页面滚动（反向同理）。
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const COOLDOWN = 520; // 一次滑动只走一步，惯性滚动被吞掉
    const THRESHOLD = 24; // 很小的滑动也能触发一步
    const inZone = () => {
      const r = root.getBoundingClientRect();
      return r.top < window.innerHeight * 0.62 && r.bottom > window.innerHeight * 0.38;
    };
    const canStep = (dir: number) =>
      dir > 0 ? activeRef.current < caps.length - 1 : activeRef.current > 0;
    const step = (dir: number) => {
      const now = performance.now();
      if (now - lastStepAt.current < COOLDOWN) return;
      lastStepAt.current = now;
      accum.current = 0;
      selectPage(activeRef.current + dir);
    };
    const engage = () => {
      locked.current = true;
      accum.current = 0;
      lastStepAt.current = performance.now(); // 第一下只停住，不推进
      const top = window.scrollY + root.getBoundingClientRect().top - 88;
      window.scrollTo({ top, behavior: "smooth" });
    };
    const handle = (delta: number, prevent: () => void) => {
      if (!inZone()) { locked.current = false; return; }
      const dir = Math.sign(delta);
      if (!dir) return;
      if (!locked.current) {
        if (!canStep(dir)) return;
        prevent();
        engage();
        return;
      }
      if (!canStep(dir)) { locked.current = false; return; } // 演示结束，放行
      prevent();
      accum.current += delta;
      if (Math.abs(accum.current) >= THRESHOLD) step(dir);
    };
    const onWheel = (e: WheelEvent) => handle(e.deltaY, () => e.preventDefault());
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) return;
      const y = e.touches[0].clientY;
      const delta = touchY - y;
      handle(delta * 2, () => e.preventDefault());
      if (locked.current) touchY = y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!locked.current) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") handle(60, () => e.preventDefault());
      if (e.key === "ArrowUp" || e.key === "PageUp") handle(-60, () => e.preventDefault());
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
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
            <span className="row-index font-mono text-[16px]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h4 className="font-serifcn text-[21px] font-semibold tracking-wide text-fg">
                {c.t}
              </h4>
              <p className="mt-1.5 max-w-[54ch] text-[19px] leading-[1.9] text-mute">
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
        <div className="mb-8 font-mono text-[16px] tracking-[0.32em] text-dim">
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
          <div className="monitus-cover">
            <div className="monitus-copy">
              <div className="monitus-label font-mono">
                <span className="text-accent-soft">02 · A</span><i aria-hidden /><span>产品介绍</span>
              </div>
              <h3 className="monitus-title font-serif italic">Monitus</h3>
              <p className="monitus-subtitle font-serifcn">墨鉴 · 开源软件供应链安全检测工具</p>
              <p className="monitus-description">发布前，厘清项目中的每一层依赖。墨鉴从项目清单和锁文件中读取依赖关系，识别已知漏洞，提示许可证风险，并生成可供开发、构建和交付使用的报告。</p>
              <div className="monitus-actions">
                <a href="https://github.com/xamyinfo/monitus" target="_blank" rel="noreferrer" className="btn btn-primary">查看开源项目</a>
              </div>
              <div className="monitus-license"><span className="font-mono">MIT LICENSE</span><p>保留版权与许可声明，可自由使用、修改和商用。</p></div>
            </div>
            <div className="monitus-art">
              <OilPaint motif="tide"/>
              <span aria-hidden="true" className="monitus-number text-outline font-serif italic">01</span>
              <MonitusVisual />
            </div>
            <div className="monitus-languages language-strip">
              <span className="monitus-language-label">支持语言</span>
              {monitus.langs.map(l => <div key={l}><LangIcons lang={l}/><span>{l}</span></div>)}
            </div>
          </div>
          <div className="demo-caption">
            <h4>一次扫描，六项检查与交付能力</h4>
            <p>下方为命令行输出示例。<span className="hidden lg:inline">滚动查看各项能力，蓝色高亮标出对应的输出。</span></p>
          </div>
          <ProductDemo />
        </div>

        {/* ——— 学桥（镜像布局）——— */}
        <div id="xueqiao" className="section-fade product-chapter pb-32 lg:pb-44">
          <OilPaint motif="meadow"/>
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
              <p className="text-[18.5px] leading-[2.05] text-mute">
                {xueqiao.desc}
              </p>
              <div className="role-list">
                <div className="mb-4 flex items-baseline justify-between font-mono text-[15px] tracking-[0.26em] text-dim">
                  <span>使用角色 —</span>
                  <span className="text-accent-soft">
                    {String(xueqiao.roles.length).padStart(2, "0")}
                  </span>
                </div>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {xueqiao.roles.map((r, i) => (
                    <li
                      key={r.name}
                      className="group rounded-xl bg-surface/35 p-4 transition-colors duration-300 hover:bg-surface/65"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[15px] tracking-[0.1em] text-dim transition-colors duration-300 group-hover:text-accent-soft">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-serifcn text-[19.5px] font-semibold tracking-wide text-fg">
                          {r.name}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[16.5px] leading-[1.75] text-mute">
                        {r.d}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="font-mono text-[16px] tracking-[0.2em] text-dim">
                微信内搜索「<span className="text-accent-soft">学桥</span>」
              </p>
          </div>
          <div className="demo-caption">
            <h4>跟着小旸上一节数学课</h4>
            <p>在「点评」切换语气，到「作业」勾选最后一道练习，再打开「反馈」，看看家长会收到怎样的课后小结。</p>
          </div>
          <ProductDemo education />
          <Experience education />
        </div>
      </div>
    </section>
  );
}
