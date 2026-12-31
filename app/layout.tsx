import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/noto-serif-sc/400.css";
import "@fontsource/noto-serif-sc/600.css";
import "@fontsource/noto-serif-sc/900.css";
import "./globals.css";
import "./oil.css";
import OilMaterial from "@/components/oil-material";

export const metadata: Metadata = {
  metadataBase: new URL("https://mingyanginfo.com"),
  title: "明旸信息 mingyanginfo — 软件供应链安全 × 教育辅助",
  description:
    "西安明旸信息技术有限公司（明旸信息）以技术连接未来、用智能创造价值：AI 驱动的软件供应链安全检测工具 Monitus，与家教辅助微信小程序学桥。",
  keywords: [
    "明旸信息",
    "西安明旸信息技术有限公司",
    "Monitus",
    "软件供应链安全",
    "SBOM",
    "学桥",
    "人工智能",
    "软件开发",
  ],
  verification: {
    other: { "baidu-site-verification": "codeva-eviw6xNSDY" },
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "明旸信息 mingyanginfo",
    title: "明旸信息 mingyanginfo — 软件供应链安全 × 教育辅助",
    description:
      "以技术连接未来，用智能创造价值。AI 驱动的软件供应链安全检测工具 Monitus 与家教辅助微信小程序学桥。",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
  ],
};

// 首帧之前同步主题，避免暗色用户看到亮色闪烁
const themeInit = `(function(){try{var t=localStorage.getItem("theme");var dark=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(dark)document.documentElement.classList.add("dark");}catch(e){}})()`;

// Cloudflare Web Analytics：在 Cloudflare 控制台启用站点的 Web Analytics 后，把 beacon token 填入此处即可开启统计
const cfAnalyticsToken = "";

// 结构化数据：帮助搜索引擎确认站点主体（公司全称、地址、联系方式与产品）
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://mingyanginfo.com/#organization",
      name: "西安明旸信息技术有限公司",
      alternateName: "明旸信息",
      url: "https://mingyanginfo.com/",
      logo: "https://mingyanginfo.com/logo-icon.svg",
      email: "hr@mingyanginfo.com",
      slogan: "以技术连接未来，用智能创造价值",
      address: {
        "@type": "PostalAddress",
        addressCountry: "CN",
        addressRegion: "陕西省",
        addressLocality: "西安市",
        streetAddress: "雁塔区电子三路悦熙广场",
      },
      sameAs: ["https://github.com/xamyinfo/monitus"],
    },
    {
      "@type": "WebSite",
      "@id": "https://mingyanginfo.com/#website",
      name: "明旸信息 mingyanginfo",
      url: "https://mingyanginfo.com/",
      inLanguage: "zh-CN",
      publisher: { "@id": "https://mingyanginfo.com/#organization" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <OilMaterial />
        {children}
        {cfAnalyticsToken && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfAnalyticsToken })}
          />
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zyocw3ikzo");`,
          }}
        />
        <div aria-hidden className="grain" />
      </body>
    </html>
  );
}
