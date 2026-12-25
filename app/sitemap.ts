import type { MetadataRoute } from "next";
import { team } from "../data/team";
import { blogPosts } from "../data/blog";

// 静态导出：构建时生成 out/sitemap.xml
export const dynamic = "force-static";

const BASE = "https://mingyanginfo.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/tech`, changeFrequency: "weekly", priority: 0.9 },
    // 技术文章：带发布日期作 lastModified，方便搜索引擎及时收录与更新
    ...blogPosts.map((post) => ({
      url: `${BASE}/tech/${post.slug}`,
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${BASE}/team`, changeFrequency: "monthly", priority: 0.8 },
    ...team.map((p) => ({
      url: `${BASE}/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
