import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import OilPaint from "@/components/oil-paint";
import ResponsibilityMotion from "@/components/responsibility-motion";
import QinlingRidge from "./qinling-ridge";
import "./responsibility.css";

export const metadata: Metadata = {
  title: "明旸责任 — 明旸信息",
  description:
    "了解西安明旸信息技术有限公司的责任理念：企业文化、社会责任、绿色发展与员工关怀，让技术进步与社会价值同行。",
  alternates: { canonical: "/responsibility" },
  openGraph: {
    title: "明旸责任 — 明旸信息",
    description: "以负责任的创新，让技术进步与社会价值同行。",
    url: "/responsibility",
    type: "website",
    locale: "zh_CN",
    siteName: "明旸信息 mingyanginfo",
    images: [{ url: "/responsibility/hero.webp", alt: "自然光下的工作空间（场景示意）" }],
  },
};

// 责任理念及发展方向，不将尚未核实的项目、福利或环保成果写成既成事实。
const pillars = [
  {
    id: "culture",
    title: "企业文化",
    english: "Our Culture",
    headline: "让每一种想法都有生长的空间",
    description:
      "我们珍视好奇心、诚实与独立思考，倡导开放沟通、相互尊重与跨领域协作。技术创新不应停留在概念上，而应落到真实的问题、可验证的成果与长期的用户价值上。我们希望让每位成员都能参与有意义的产品探索，在坚持专业标准的同时保留尝试和改进的空间。",
    plan: "持续完善技术分享、项目复盘与经验沉淀机制，鼓励跨领域交流与积极反馈，让团队在解决实际问题的过程中共同成长。",
    principles: ["开放协作", "诚信务实", "持续学习"],
    image: "/responsibility/culture.webp",
    detail: { image: "/responsibility/culture-detail.webp", alt: "自然光照在有笔记本和咖啡杯的共用工作桌上" },
    alt: "几位年轻的科技工作者围绕白板讨论项目方案",
    position: "center 48%",
  },
  {
    id: "society",
    title: "社会责任",
    english: "Social Impact",
    headline: "让技术回应真实的社会需求",
    description:
      "在软件供应链安全与教育辅助两个场景中，我们关注技术给人带来的实际价值。我们希望通过安全检测与风险识别帮助开发者提升软件可信度，通过教育辅助工具为学习者与教育工作者提供更有效的支持。创新应尊重用户的知情权、隐私和选择权，并在适合的边界内发挥人工智能的能力。",
    plan: "以开源技术交流、负责任的漏洞披露与教育资源共享为长期方向，逐步探索面向开发者、学生及教育工作者的安全实践与技术普及。",
    principles: ["负责任的创新", "安全与隐私", "开放知识"],
    image: "/responsibility/society.webp",
    alt: "大学学习空间里，几位年轻人围绕电脑交流和学习",
    position: "center 48%",
  },
  {
    id: "environment",
    title: "环保责任",
    english: "Green Development",
    headline: "在每一个细节中减少环境负担",
    description:
      "绿色发展既关乎日常选择，也关乎工程实践。人工智能的发展带来了新的计算资源需求，因此我们将性能、资源效率与实际需求一同纳入技术决策，反对无效的计算堆叠。我们倡导节能办公、数字化协作、设备合理利用及低碳出行，探索兼顾创新能力和环境影响的发展方式。",
    plan: "逐步建立资源使用与算力效率的关注指标，探索更适宜的模型规模、按需推理与设备全生命周期管理，在能力满足需求的前提下减少不必要的资源浪费。",
    principles: ["节能与资源利用", "低碳办公", "高效计算"],
    image: "/responsibility/environment.webp",
    detail: { image: "/responsibility/environment-detail.webp", alt: "办公窗边的可重复使用水瓶、陶瓷杯与绿植" },
    alt: "绿树掩映的现代办公建筑旁停放着自行车",
    position: "center 50%",
  },
  {
    id: "employee-care",
    title: "员工福利与关怀",
    english: "People & Well-being",
    headline: "尊重每一个人，也关心每一种成长",
    description:
      "人才是团队发展的根本。我们重视平等尊重、健康的工作节奏与成员成长，倡导沟通透明与相互支持的工作氛围。希望在研发过程中，成员不仅能够积累专业能力，也能获得表达意见、参与决策及探索个人发展方向的机会，让工作与生活保持可持续的平衡。",
    plan: "逐步探索适合团队发展阶段的学习支持、成员反馈、合理工作安排与福利机制，尊重劳动权益，鼓励技术学习及职业发展。",
    principles: ["身心健康", "成长支持", "平等与尊重"],
    note: "具体福利与保障安排以公司实际制度及依法执行的规定为准。",
    image: "/responsibility/care.webp",
    alt: "几位年轻的同事在明亮的工作空间里休息、交谈",
    position: "center 48%",
  },
];

const roadmap = [
  {
    id: "ai",
    title: "负责任的 AI 与可信创新",
    description: "把安全、可靠、透明和以人为本的原则逐步融入人工智能产品的研发全生命周期。",
    image: "/responsibility/roadmap-ai.webp",
    alt: "技术人员在现代计算设备实验空间中检查服务器机柜",
    actions: [
      {
        title: "模型可靠性与安全评估",
        detail: "针对软件供应链检测与教育辅助场景，完善模型评测、困难样本分析与风险分级，关注误报、漏报、不确定性与真实使用表现。重要判断保留必要的人工复核。",
      },
      {
        title: "数据保护与合规设计",
        detail: "坚持按需收集和最小必要使用原则，探索数据来源管理、授权范围、访问控制、脱敏与留存机制，减少未经授权的数据使用风险。",
      },
      {
        title: "透明、可解释与持续纠错",
        detail: "逐步完善模型版本记录、结果依据说明、局限提示与反馈渠道，让用户理解 AI 建议的适用范围，并能够对错误结果提出反馈。",
      },
      {
        title: "开放知识与安全生态",
        detail: "探索通过技术文章、开源项目、安全实践与教育辅助知识分享，为开发者与学习者提供可理解、可复用的技术资源。",
      },
    ],
  },
  {
    id: "green",
    title: "绿色技术与可持续发展",
    description: "在满足产品性能、安全和可用性要求的基础上，持续寻找更高效、更节约资源的技术方案。",
    image: "/responsibility/roadmap-green.webp",
    alt: "层叠的青翠山峦与采用屋顶光伏的现代建筑",
    actions: [
      {
        title: "高效模型与按需计算",
        detail: "以真实任务需求为依据选择模型规模和推理方式，探索轻量模型、量化、缓存及计算复用等方法，并通过效果评测检验优化的合理性。",
      },
      {
        title: "资源效率与持续度量",
        detail: "逐步建立对计算时间、硬件利用率与任务资源开销的基线记录，具备条件时进一步关注能源消耗，用可比较的指标指导节能优化。",
      },
      {
        title: "绿色办公与设备管理",
        detail: "倡导数字化流程、节约纸张与办公能耗、设备维护及合理延长使用寿命，探索合规回收和闲置设备再利用，减少不必要的资源消耗。",
      },
      {
        title: "责任采购与长期改进",
        detail: "在选择云服务、计算设备及合作伙伴时，逐步将资源效率、可维护性与可获得的环境信息纳入考量，持续回顾绿色发展实践。",
      },
    ],
  },
];

function ResponsibilityStory({ p, reverse = false }: { p: (typeof pillars)[number]; reverse?: boolean }) {
  return (
    <section id={p.id} aria-labelledby={`${p.id}-title`} className={`responsibility-story${reverse ? " responsibility-story-reverse" : ""}`}>
      <div className={`responsibility-story-visual${p.detail ? " responsibility-story-visual-paired" : ""}`}>
        <div className="responsibility-photo responsibility-story-photo" data-responsibility-reveal="photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.image}
          alt={p.alt}
          width={1200}
          height={800}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: p.position }}
        />
        </div>
        {p.detail && (
          <div className="responsibility-photo responsibility-detail-photo" data-responsibility-reveal="photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.detail.image} alt={p.detail.alt} width={960} height={640} loading="lazy" decoding="async" />
          </div>
        )}
      </div>
      <div className="responsibility-story-content" data-responsibility-reveal="copy">
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[14px] font-semibold tracking-[0.1em] text-accent-soft">
          {p.title}
          <span className="font-serif text-[20px] italic font-normal tracking-normal text-dim">{p.english}</span>
        </p>
        <h2 id={`${p.id}-title`} className="mt-4 font-serifcn text-[clamp(1.9rem,3.1vw,3.15rem)] font-black leading-[1.35] tracking-[-0.02em]">
          {p.headline}
        </h2>
        <p className="mt-5 text-[17px] leading-[1.95] text-mute">{p.description}</p>
        <p className="mt-4 text-[15px] leading-[1.95] text-mute"><strong className="font-semibold text-fg">行动方向：</strong>{p.plan}</p>
        <ul className="responsibility-principles mt-7 flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-5" aria-label={`${p.title}关注方向`}>
          {p.principles.map((principle) => <li key={principle}>{principle}</li>)}
        </ul>
        {p.note && <p className="mt-4 text-[13px] leading-[1.8] text-dim">{p.note}</p>}
      </div>
    </section>
  );
}

export default function ResponsibilityPage() {
  return (
    <>
      <Navbar current="/responsibility" />
      <ResponsibilityMotion />
      <main className="responsibility-page">
        <nav className="responsibility-chapter-nav" aria-label="责任章节导航">
          {pillars.map((p) => (
            <a key={p.id} href={`#${p.id}`} aria-label={p.title}>
              <span className="responsibility-chapter-dot" aria-hidden="true" />
              <span className="responsibility-chapter-label" aria-hidden="true">{p.title}</span>
            </a>
          ))}
          <a href="#roadmap" aria-label="责任发展规划">
            <span className="responsibility-chapter-dot" aria-hidden="true" />
            <span className="responsibility-chapter-label" aria-hidden="true">责任发展规划</span>
          </a>
        </nav>
        <div className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:pt-32 lg:px-12 lg:pt-40 lg:pb-32">
          <div className="responsibility-opening-stage">
            <div className="responsibility-first-screen">
              <header className="responsibility-heading">
                <div className="responsibility-header-art" aria-hidden="true"><OilPaint motif="meadow" /></div>
                <div className="responsibility-title-block" data-responsibility-reveal="copy">
                  <h1 className="font-serifcn font-black leading-[1.09] tracking-[-0.025em] text-[clamp(3rem,6.6vw,6rem)]">
                    明旸责任
                  </h1>
                  <p className="mt-3 font-serif text-[clamp(1.4rem,2.5vw,2rem)] italic leading-none text-dim">
                    Responsibility &amp; Commitment
                  </p>
                </div>
                <div className="responsibility-intro" data-responsibility-reveal="copy">
                  <p className="text-[clamp(1.25rem,2.1vw,1.65rem)] font-semibold leading-relaxed">
                    让技术进步与社会价值同行。
                  </p>
                  <p className="mt-3 text-[17px] leading-[1.95] text-mute">
                    我们相信，企业的价值，不仅体现在创造了怎样的产品，也体现在如何对待每一个人、每一份信任与我们共同生活的环境。
                  </p>
                </div>
              </header>

              <figure className="responsibility-hero mt-9 lg:mt-12">
                <div className="responsibility-photo responsibility-hero-photo" data-responsibility-reveal="photo">
                  {/* Static export: locally optimized WebP, no remote image dependencies. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/responsibility/hero.webp"
                    width={1672}
                    height={941}
                    alt="自然光下的现代科技工作空间，人与环境和谐共处"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
                <figcaption className="responsibility-caption">
                  <span>AI生成</span>
                </figcaption>
              </figure>
            </div>

            <div className="responsibility-opening-cover">
              <nav aria-label="明旸责任栏目" className="responsibility-index" data-responsibility-reveal="copy">
                {pillars.map((p) => (
                  <a key={p.id} href={`#${p.id}`} className="group link-slide flex items-center justify-between gap-3">
                    <span>{p.title}</span>
                    <span className="text-accent-soft" aria-hidden>↘</span>
                  </a>
                ))}
                <a href="#roadmap" className="group link-slide flex items-center justify-between gap-3">
                  <span>责任发展规划</span>
                  <span className="text-accent-soft" aria-hidden>↘</span>
                </a>
              </nav>

              <div className="responsibility-pillars">
                <ResponsibilityStory p={pillars[0]} />
              </div>
            </div>
          </div>

          <div className="responsibility-following">
            {pillars.slice(1).map((p, i) => <ResponsibilityStory key={p.id} p={p} reverse={(i + 1) % 2 === 1} />)}
            <section id="roadmap" className="responsibility-planning" aria-labelledby="roadmap-title">
              <div className="responsibility-plan-heading">
                <div data-responsibility-reveal="copy">
                  <h2 id="roadmap-title" className="font-serifcn text-[clamp(2.2rem,4vw,3.7rem)] font-black leading-[1.2] tracking-[-0.025em]">
                    责任发展规划
                  </h2>
                  <p className="mt-4 max-w-[46rem] text-[17px] leading-[1.95] text-mute">
                    我们将社会责任与技术研发结合，以长期发展为视角，围绕人工智能的可靠应用、资源效率与可持续经营，逐步探索可落实、可评估的实践路径。
                  </p>
                </div>
                <QinlingRidge />
              </div>
              <div className="responsibility-plan-grid">
                {roadmap.map((plan) => (
                  <article key={plan.id} className={`responsibility-plan${plan.id === "green" ? " responsibility-plan-reverse" : ""}`}>
                    <div className="responsibility-photo responsibility-plan-photo" data-responsibility-reveal="photo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={plan.image} alt={plan.alt} width={1200} height={800} loading="lazy" decoding="async" />
                    </div>
                    <div className="responsibility-plan-copy" data-responsibility-reveal="copy">
                      <h3 className="font-serifcn text-[clamp(1.55rem,2.3vw,2.1rem)] font-semibold leading-[1.4] text-fg">{plan.title}</h3>
                      <p className="mt-3 text-[16px] leading-[1.9] text-mute">{plan.description}</p>
                    </div>
                    <dl className="responsibility-plan-actions" aria-label={plan.title + "行动方向"}>
                      {plan.actions.map((action) => (
                        <div key={action.title} data-responsibility-reveal="copy">
                          <dt className="font-serifcn text-[17px] font-semibold leading-relaxed text-accent-soft">{action.title}</dt>
                          <dd className="mt-2 text-[15px] leading-[1.9] text-mute">{action.detail}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <figure className="responsibility-photo responsibility-hero-photo mb-10 sm:mb-14 lg:mb-20" data-responsibility-reveal="photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/responsibility/workspace.webp"
              width={1672}
              height={941}
              alt="阳光照进共享办公空间，年轻的科技从业者围坐协作"
              loading="lazy"
              decoding="async"
              style={{ objectPosition: "center 54%" }}
            />
          </figure>

          <section className="responsibility-closing border-t border-line" aria-labelledby="responsibility-closing-title">
            <div className="responsibility-closing-art" aria-hidden="true"><OilPaint motif="meadow" /></div>
            <div data-responsibility-reveal="copy">
              <h2 id="responsibility-closing-title" className="font-serifcn text-[clamp(2rem,3.8vw,3.5rem)] font-black leading-[1.3] tracking-[-0.025em]">
                责任，是一件长期的事。
              </h2>
              <p className="mt-4 text-[17px] leading-[1.9] text-mute max-w-[44rem]">
                这些理念也是我们持续努力的方向。欢迎关注明旸信息，与我们分享对负责任创新及可持续发展的建议。
              </p>
            </div>
            <Link href="/#contact" className="btn btn-ghost responsibility-contact shrink-0">
              与我们交流 <span aria-hidden>↗</span>
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
