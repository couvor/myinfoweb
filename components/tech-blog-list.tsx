"use client";

import { useState } from "react";
import Link from "next/link";
import { blogCategories, type BlogPost } from "@/data/blog";

export default function TechBlogList({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const [activeCategory, setActiveCategory] = useState("全部");

  const editorPick = posts.find((p) => p.editorPick) ?? posts[0];
  const featuredPosts = posts.filter(
    (p) => p.featured && p.slug !== editorPick?.slug
  );

  const filtered = posts.filter(p =>
    (activeCategory === "全部" || activeCategory === p.category) &&
    [p.title, p.author, p.summary, ...p.tags, ...p.sections.map(s => s.heading)].join(" ").toLowerCase().includes(term)
  );

  return (
    <div className="mt-12 space-y-16">
      {/* 1. 开篇推荐（仅在「全部」视图展示） */}
      {activeCategory === "全部" && editorPick && (
        <section aria-label="开篇推荐">
          <Link
            href={`/tech/${editorPick.slug}`}
            className="group block rounded-2xl border border-line bg-surface/40 p-7 transition-all duration-500 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface/70 sm:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[15.5px] tracking-[0.2em] text-dim">
              <div className="flex items-center gap-3">
                <span className="rounded-sm bg-accent/12 px-2.5 py-0.5 text-accent-soft">
                  {editorPick.category}
                </span>
                <span>{editorPick.date}</span>
              </div>
              <span>{editorPick.readTime} READ</span>
            </div>

            <h2 className="mt-5 font-serifcn text-[clamp(1.65rem,3.1vw,2.4rem)] font-bold leading-[1.25] tracking-[-0.01em] text-fg transition-colors duration-300 group-hover:text-accent-soft">
              {editorPick.title}
            </h2>
            <p className="mt-3 font-sans text-[19.5px] leading-relaxed text-mute">
              {editorPick.summary}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <div className="flex flex-wrap items-center gap-2">
                {editorPick.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[15px] tracking-[0.12em] text-dim"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <span className="font-mono text-[16px] tracking-[0.18em] text-fg transition-transform duration-300 group-hover:translate-x-1">
                阅读全文 →
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* 2. 精选文章（仅在「全部」视图展示） */}
      {activeCategory === "全部" && featuredPosts.length > 0 && (
        <section aria-label="精选文章">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {featuredPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/tech/${post.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface/25 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface/55"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[15px] tracking-[0.18em] text-dim">
                    <span className="text-accent-soft">{post.category}</span>
                    <span>{post.date}</span>
                  </div>
                  <h3 className="mt-3 font-serifcn text-[1.25rem] font-bold leading-snug text-fg transition-colors duration-300 group-hover:text-accent-soft">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 font-sans text-[18px] leading-relaxed text-mute">
                    {post.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-4 font-mono text-[15px] tracking-[0.14em] text-dim">
                  <span>{post.author} · {post.readTime}</span>
                  <span className="text-fg transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. 全部文章与分类筛选 */}
      <section aria-label="全部文章">
        <div className="journal-search">
          <input type="search" aria-label="搜索技术文章" placeholder="搜索标题、作者或技术关键词" value={query} onChange={e=>setQuery(e.target.value)}/>
          <small aria-live="polite">{filtered.length} 篇文章</small>
        </div>
        <div
          role="tablist"
          aria-label="文章分类"
          className="flex flex-wrap items-center gap-2 border-b border-line pb-6"
        >
          {blogCategories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 font-mono text-[16px] tracking-[0.14em] transition-all duration-300 ${
                  active
                    ? "border-accent bg-accent text-white shadow-sm"
                    : "border-line bg-transparent text-mute hover:border-line-strong hover:text-fg"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {!filtered.length && <button className="btn btn-ghost mt-8" onClick={()=>{setQuery("");setActiveCategory("全部")}}>没有匹配文章，查看全部 →</button>}
        <div className="journal-results divide-y divide-line border-b border-line" key={activeCategory+term}>
          {filtered.map((post, idx) => (
            <Link
              key={post.slug}
              href={`/tech/${post.slug}`}
              className="group grid grid-cols-1 gap-4 py-8 transition-colors duration-300 md:grid-cols-[140px_1fr_auto] md:items-baseline md:gap-8"
            >
              <div className="flex items-center gap-3 font-mono text-[15.5px] tracking-[0.18em] text-dim md:flex-col md:items-start md:gap-1.5">
                <span className="text-accent-soft">
                  {String(idx + 1).padStart(2, "0")} · {post.category}
                </span>
                <span>{post.date}</span>
              </div>

              <div>
                <h3 className="font-serifcn text-[clamp(1.25rem,2.1vw,1.6rem)] font-bold leading-[1.32] text-fg transition-colors duration-300 group-hover:text-accent-soft">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 font-sans text-[18.5px] leading-relaxed text-mute">
                  {post.summary}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[15px] tracking-[0.12em] text-dim">
                  <span>{post.author}</span>
                  <span>·</span>
                  <span>{post.readTime}</span>
                  {post.tags.map((tag) => (
                    <span key={tag} className="hidden sm:inline">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="hidden font-mono text-[16px] tracking-[0.18em] text-mute transition-all duration-300 group-hover:translate-x-1 group-hover:text-fg md:block">
                →
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
