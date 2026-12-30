import OilPaint from "@/components/oil-paint";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts } from "@/data/blog";
import SubpageNavbar from "@/components/subpage-navbar";
import CoffeeSupport from "@/components/coffee-support";
import Footer from "@/components/footer";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return { title: "文章未找到 — 明旸技术" };
  return {
    title: `${post.title} — 明旸技术`,
    description: post.summary,
    keywords: post.tags,
    alternates: {
      canonical: `https://mingyanginfo.com/tech/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      url: `https://mingyanginfo.com/tech/${post.slug}`,
      siteName: "明旸信息 mingyanginfo",
      type: "article",
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
      locale: "zh_CN",
    },
  };
}

export default async function TechArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = blogPosts.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const post = blogPosts[index];
  const prevPost = index > 0 ? blogPosts[index - 1] : null;
  const nextPost = index < blogPosts.length - 1 ? blogPosts[index + 1] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    alternativeHeadline: post.subtitle,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.date,
    author: {
      "@type": post.author === "明旸信息" ? "Organization" : "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: "西安明旸信息技术有限公司",
      url: "https://mingyanginfo.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://mingyanginfo.com/tech/${post.slug}`,
    },
    keywords: post.tags.join(", "),
    articleSection: post.category,
    inLanguage: "zh-CN",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SubpageNavbar
        backHref="/tech"
        backLabel="文章列表"
        ariaLabel="文章页导航"
      />

      <main className="tech-article relative overflow-x-clip bg-white transition-colors duration-500 dark:bg-[#0a0a0c]">
        <OilPaint motif="tide"/>
        <div
          aria-hidden
          className="ambient parallax right-[-12vw] top-[-14%] h-[50vh] w-[58vw] bg-accent opacity-[0.07]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_55%_at_50%_12%,black_20%,transparent_100%)]"
        />

        <article className="relative mx-auto max-w-[820px] px-6 pb-28 pt-32 lg:px-8 lg:pb-40 lg:pt-40">
          {/* 面包屑导航（利于搜索引擎理解层级） */}
          <nav
            aria-label="面包屑导航"
            className="rise mb-6 flex flex-wrap items-center gap-2 font-mono text-[15px] tracking-[0.16em] text-dim"
          >
            <Link href="/" className="link-slide hover:text-fg">
              首页
            </Link>
            <span aria-hidden>/</span>
            <Link href="/tech" className="link-slide hover:text-fg">
              明旸技术
            </Link>
            <span aria-hidden>/</span>
            <span className="text-mute">{post.category}</span>
          </nav>

          {/* 顶部元信息 */}
          <div className="rise mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 font-mono text-[15.5px] tracking-[0.2em] text-dim">
            <div className="flex items-center gap-3">
              <span className="text-accent-soft">{post.category}</span>
              <span>·</span>
              <time dateTime={post.date}>{post.date}</time>
            </div>
            <span>
              {post.author} · {post.readTime} READ
            </span>
          </div>

          {/* 标题区 */}
          <header>
            <h1 className="rise rise-2 font-serifcn text-[clamp(2rem,4.4vw,3.15rem)] font-black leading-[1.2] tracking-[-0.015em] text-fg">
              {post.title}
            </h1>
            <p className="rise rise-3 mt-4 font-sans text-[21px] leading-relaxed text-mute">
              {post.subtitle}
            </p>

            <div className="rise rise-3 mt-6 flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line px-3 py-1 font-mono text-[15px] tracking-[0.12em] text-dim"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </header>

          {/* 核心摘要 / TL;DR（便于搜索引擎与 AI 精准提取引用） */}
          <aside
            aria-label="核心摘要"
            className="rise rise-4 mt-10 rounded-xl border border-line bg-surface/40 p-6"
          >
            <div className="font-mono text-[15px] tracking-[0.2em] text-accent-soft">
              TL;DR · 核心摘要
            </div>
            <p className="mt-2 font-sans text-[19px] leading-relaxed text-fg/90">
              {post.summary}
            </p>
          </aside>

          <nav className="reading-map" aria-label="文章目录">
            <strong>本篇目录</strong>
            {post.sections.map((section,i)=><a href={`#part-${i+1}`} key={section.heading}>
              <small>{String(i+1).padStart(2,"0")}</small>{section.heading}
            </a>)}
          </nav>
          {/* 正文内容 */}
          <div className="rise rise-4 mt-12 space-y-12 border-t border-line pt-12">
            {post.sections.map((sec, idx) => (
              <section id={`part-${idx+1}`} key={idx} className="space-y-5">
                <h2 className="font-serifcn text-[1.45rem] font-bold tracking-[-0.01em] text-fg sm:text-[1.65rem]">
                  <span className="mr-3 font-mono text-[17px] font-normal text-accent-soft">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {sec.heading}
                </h2>

                {sec.paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-sans text-[20px] leading-[1.85] text-fg/88"
                  >
                    {para}
                  </p>
                ))}

                {sec.callout && (
                  <blockquote className="rounded-xl border-l-2 border-accent bg-surface/50 px-5 py-4 font-sans text-[18.5px] leading-relaxed text-mute">
                    {sec.callout}
                  </blockquote>
                )}

                {sec.code && (
                  <div className="overflow-hidden rounded-xl border border-line bg-surface/60">
                    <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[15px] tracking-[0.18em] text-dim">
                      <span>{sec.code.lang.toUpperCase()}</span>
                    </div>
                    <pre className="overflow-x-auto p-4 font-mono text-[17px] leading-relaxed text-fg">
                      <code>{sec.code.snippet}</code>
                    </pre>
                  </div>
                )}
              </section>
            ))}
          </div>

          {["reading-sbom","lesson-observation","motion-and-reading"].includes(post.slug) && (
            <a className="lab-link" href={post.slug === "reading-sbom" ? "/#release-lab" : post.slug === "lesson-observation" ? "/#lesson-lab" : "/#products"}>
              {post.slug === "reading-sbom" ? "模拟一次依赖升级" : post.slug === "lesson-observation" ? "试写一份课堂记录" : "查看产品滚动演示"} <span>↗</span>
            </a>
          )}
          {/* 底部文章导航 */}
          <nav
            aria-label="上下篇导航"
            className="mt-20 grid grid-cols-1 gap-4 border-t border-line pt-10 sm:grid-cols-2"
          >
            {prevPost ? (
              <Link
                href={`/tech/${prevPost.slug}`}
                className="group min-w-0 rounded-xl border border-line p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface/40"
              >
                <span className="font-mono text-[15px] tracking-[0.18em] text-dim">
                  ← 上一篇
                </span>
                <p className="mt-2 font-serifcn text-[20px] font-semibold leading-snug text-fg transition-colors group-hover:text-accent-soft">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextPost && (
              <Link
                href={`/tech/${nextPost.slug}`}
                className="group min-w-0 rounded-xl border border-line p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface/40 sm:text-right"
              >
                <span className="font-mono text-[15px] tracking-[0.18em] text-dim">
                  下一篇 →
                </span>
                <p className="mt-2 font-serifcn text-[20px] font-semibold leading-snug text-fg transition-colors group-hover:text-accent-soft">
                  {nextPost.title}
                </p>
              </Link>
            )}
          </nav>

          <CoffeeSupport variant="article" />
        </article>
      </main>

      <Footer />
    </>
  );
}
