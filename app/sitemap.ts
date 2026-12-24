import type { MetadataRoute } from "next";
import { team } from "../data/team";

// 静态导出：构建时生成 out/sitemap.xml
export const dynamic = "force-static";

const BASE = "https://mingyanginfo.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/team`, changeFrequency: "monthly", priority: 0.8 },
    ...team.map((p) => ({
      url: `${BASE}/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
