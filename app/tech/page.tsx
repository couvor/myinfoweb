import OilPaint from "@/components/oil-paint";
import type { Metadata } from "next";
import { blogPosts } from "@/data/blog";
import Navbar from "@/components/navbar";
import TechBlogList from "@/components/tech-blog-list";
import CoffeeSupport from "@/components/coffee-support";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "明旸技术 — 明旸信息 | 系统架构与工程实践",
  description:
    "西安明旸信息技术有限公司技术分享博客：聚焦软件供应链安全、Monitus 边缘可观测性、Static-First 架构、AI 推理网关与高可用工程实践。",
  keywords: [
    "明旸技术",
    "明旸信息",
    "Monitus",
    "软件供应链安全",
    "边缘可观测性",
    "系统架构",
    "Next.js",
    "Cloudflare Workers",
  ],
  alternates: {
    canonical: "https://mingyanginfo.com/tech",
  },
  openGraph: {
    title: "明旸技术 — 明旸信息",
    description:
      "西安明旸信息技术有限公司技术分享博客：系统架构、工程实践、AI 基础设施与前端性能。",
    url: "https://mingyanginfo.com/tech",
    siteName: "明旸信息 mingyanginfo",
    type: "website",
    locale: "zh_CN",
  },
};

export default function TechPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "明旸技术",
    description:
      "西安明旸信息技术有限公司技术分享博客：系统架构、工程实践、AI 基础设施与前端性能。",
    url: "https://mingyanginfo.com/tech",
    publisher: {
      "@type": "Organization",
      name: "西安明旸信息技术有限公司",
      url: "https://mingyanginfo.com",
    },
    blogPost: blogPosts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.summary,
      datePublished: post.date,
      author: {
        "@type": "Person",
        name: post.author,
      },
      url: `https://mingyanginfo.com/tech/${post.slug}`,
      keywords: post.tags.join(", "),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar current="/tech" />

      <main className="relative tech-journal overflow-x-clip bg-white transition-colors duration-500 dark:bg-[#0a0a0c]">
        <OilPaint motif="tide"/>
        <div
          aria-hidden
          className="ambient parallax right-[-12vw] top-[-14%] h-[56vh] w-[62vw] bg-accent opacity-[0.08]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_62%_at_50%_16%,black_25%,transparent_100%)]"
        />

        <div className="relative mx-auto max-w-[1200px] px-6 pb-28 pt-32 lg:px-12 lg:pb-44 lg:pt-44">
          <div className="rise rise-2 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
            <div>
              <h1 className="font-serifcn text-[clamp(2.8rem,6vw,5.2rem)] font-black leading-[1.08] tracking-[-0.015em]">
                明旸技术
              </h1>
              <p className="mt-2.5 font-serif text-[clamp(1.4rem,2.4vw,1.9rem)] italic leading-tight text-dim">
                Engineering & Architecture Journal
              </p>
            </div>
            <div className="inline-flex items-baseline gap-2 rounded-xl border border-line bg-surface/40 px-3.5 py-1.5 shadow-[inset_0_1px_0_var(--bevel)]">
              <span className="font-serif text-[22px] italic leading-none tabular-nums text-fg">
                {String(blogPosts.length).padStart(2, "0")}
              </span>
              <span className="font-mono text-[15px] tracking-[0.18em] text-dim">
                篇技术分享
              </span>
            </div>
          </div>

          <div className="rise rise-4">
            <p className="mt-8 max-w-2xl leading-8 text-mute">
              我们在这里记录工程决策背后的取舍。如何把不同语言的依赖文件整理成一张图？模型服务变慢时，网关该怎样切换？怎样把课堂上的一次错误写成可验证的复习任务？从一个具体问题出发，看看我们怎样拆解它。
            </p>
            <TechBlogList posts={blogPosts} />
            <CoffeeSupport variant="banner" />
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
