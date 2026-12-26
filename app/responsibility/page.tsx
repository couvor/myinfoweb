import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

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
      "我们珍视好奇心、诚实与独立思考，倡导开放沟通、相互尊重与跨领域协作。无论是产品设计还是技术研发，都从真实需求出发，在不断探索和反思中共同成长。",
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
      "在软件供应链安全与教育辅助两个场景中，我们关注技术给人带来的实际价值。我们将负责任的产品设计、信息安全和知识共享视为长期方向，努力让创新更安全、更易用，也让更多人能够受益。",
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
      "绿色发展既关乎日常选择，也关乎工程实践。我们倡导节能办公、数字化协作及合理利用设备资源，并将计算效率与资源消耗纳入技术设计的考量，探索更可持续的发展方式。",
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
      "人才是团队发展的根本。我们重视平等尊重、健康的工作节奏与成员成长，期待通过持续沟通、学习支持和合理的工作安排，建设有温度、有归属感的工作环境。",
    principles: ["身心健康", "成长支持", "平等与尊重"],
    note: "具体福利与保障安排以公司实际制度及依法执行的规定为准。",
    image: "/responsibility/care.webp",
    alt: "几位年轻的同事在明亮的工作空间里休息、交谈",
    position: "center 48%",
  },
];

export default function ResponsibilityPage() {
  return (
    <>
      <Navbar current="/responsibility" />
      <main className="responsibility-page">
        <div className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:pt-32 lg:px-12 lg:pt-40 lg:pb-32">
          <header className="responsibility-heading">
            <div>
              <h1 className="font-serifcn font-black leading-[1.09] tracking-[-0.025em] text-[clamp(3rem,6.6vw,6rem)]">
                明旸责任
              </h1>
              <p className="mt-3 font-serif text-[clamp(1.4rem,2.5vw,2rem)] italic leading-none text-dim">
                Responsibility &amp; Commitment
              </p>
            </div>
            <div className="responsibility-intro">
              <p className="text-[clamp(1.25rem,2.1vw,1.65rem)] font-semibold leading-relaxed">
                让技术进步与社会价值同行。
              </p>
              <p className="mt-3 text-[17px] leading-[1.95] text-mute">
                我们相信，企业的价值，不仅体现在创造了怎样的产品，也体现在如何对待每一个人、每一份信任与我们共同生活的环境。
              </p>
            </div>
          </header>

          <figure className="responsibility-hero mt-9 lg:mt-12">
            <div className="responsibility-photo responsibility-hero-photo">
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
              <span>本页图片均为 AI 生成的场景示意，非公司实际活动照片。</span>
            </figcaption>
          </figure>

          <nav aria-label="明旸责任栏目" className="responsibility-index">
            {pillars.map((p) => (
              <a key={p.id} href={`#${p.id}`} className="group link-slide flex items-center justify-between gap-3">
                <span>{p.title}</span>
                <span className="text-accent-soft" aria-hidden>↘</span>
              </a>
            ))}
          </nav>

          <div className="responsibility-pillars">
            {pillars.map((p, i) => (
              <section key={p.id} id={p.id} aria-labelledby={`${p.id}-title`} className={`responsibility-story${i % 2 ? " responsibility-story-reverse" : ""}`}>
                <div className={`responsibility-story-visual${p.detail ? " responsibility-story-visual-paired" : ""}`}>
                  <div className="responsibility-photo responsibility-story-photo">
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
                    <div className="responsibility-photo responsibility-detail-photo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.detail.image} alt={p.detail.alt} width={960} height={640} loading="lazy" decoding="async" />
                    </div>
                  )}
                </div>
                <div className="responsibility-story-content">
                  <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[14px] font-semibold tracking-[0.1em] text-accent-soft">
                    {p.title}
                    <span className="font-serif text-[20px] italic font-normal tracking-normal text-dim">{p.english}</span>
                  </p>
                  <h2 id={`${p.id}-title`} className="mt-4 font-serifcn text-[clamp(1.9rem,3.1vw,3.15rem)] font-black leading-[1.35] tracking-[-0.02em]">
                    {p.headline}
                  </h2>
                  <p className="mt-5 text-[17px] leading-[1.95] text-mute">{p.description}</p>
                  <ul className="responsibility-principles mt-7 flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-5" aria-label={`${p.title}关注方向`}>
                    {p.principles.map((principle) => <li key={principle}>{principle}</li>)}
                  </ul>
                  {p.note && <p className="mt-4 text-[13px] leading-[1.8] text-dim">{p.note}</p>}
                </div>
              </section>
            ))}
          </div>

          <section className="responsibility-closing border-t border-line" aria-labelledby="responsibility-closing-title">
            <div>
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
