"use client";

import { useState } from "react";
import Link from "next/link";
import { blogCategories, type BlogPost } from "@/data/blog";

export default function TechBlogList({ posts }: { posts: BlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState("全部");

  const filtered =
    activeCategory === "全部"
      ? posts
      : posts.filter((p) => p.category === activeCategory);

  const featured =
    activeCategory === "全部"
      ? posts.find((p) => p.featured) ?? posts[0]
      : null;

  const rest = featured
    ? filtered.filter((p) => p.slug !== featured.slug)
    : filtered;

  return (
    <div className="mt-14">
      {/* 分类筛选栏 */}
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
              className={`cursor-pointer rounded-full border px-4 py-1.5 font-mono text-[12px] tracking-[0.14em] transition-all duration-300 ${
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

      {/* 置顶精选文章（仅在「全部」视图展示） */}
      {featured && (
        <Link
          href={`/tech/${featured.slug}`}
          className="group mt-10 block rounded-2xl border border-line bg-surface/40 p-7 transition-all duration-500 hover:border-line-strong hover:bg-surface/70 sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11.5px] tracking-[0.2em] text-dim">
            <div className="flex items-center gap-3">
              <span className="rounded-sm bg-accent/12 px-2.5 py-0.5 text-accent-soft">
                FEATURED · {featured.category}
              </span>
              <span>{featured.date}</span>
            </div>
            <span>{featured.readTime} READ</span>
          </div>

          <h2 className="mt-5 font-serifcn text-[clamp(1.6rem,3vw,2.35rem)] font-bold leading-[1.25] tracking-[-0.01em] text-fg transition-colors duration-300 group-hover:text-accent-soft">
            {featured.title}
          </h2>
          <p className="mt-2.5 font-sans text-[15.5px] leading-relaxed text-mute">
            {featured.summary}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <div className="flex flex-wrap items-center gap-2">
              {featured.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[11px] tracking-[0.12em] text-dim"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <span className="font-mono text-[12px] tracking-[0.18em] text-fg transition-transform duration-300 group-hover:translate-x-1">
              阅读全文 →
            </span>
          </div>
        </Link>
      )}

      {/* 文章列表 */}
      <div className="mt-10 divide-y divide-line border-t border-b border-line">
        {rest.map((post, idx) => (
          <Link
            key={post.slug}
            href={`/tech/${post.slug}`}
            className="group grid grid-cols-1 gap-4 py-8 transition-colors duration-300 md:grid-cols-[140px_1fr_auto] md:items-baseline md:gap-8"
          >
            <div className="flex items-center gap-3 font-mono text-[11.5px] tracking-[0.18em] text-dim md:flex-col md:items-start md:gap-1.5">
              <span className="text-accent-soft">
                {String(idx + 1).padStart(2, "0")} · {post.category}
              </span>
              <span>{post.date}</span>
            </div>

            <div>
              <h3 className="font-serifcn text-[clamp(1.25rem,2.1vw,1.6rem)] font-bold leading-[1.32] text-fg transition-colors duration-300 group-hover:text-accent-soft">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-2 font-sans text-[14.5px] leading-relaxed text-mute">
                {post.summary}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.12em] text-dim">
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

            <div className="hidden font-mono text-[12px] tracking-[0.18em] text-mute transition-all duration-300 group-hover:translate-x-1 group-hover:text-fg md:block">
              →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
