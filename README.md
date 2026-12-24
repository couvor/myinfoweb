# 明旸信息官网

西安明旸信息技术有限公司官网：[mingyanginfo.com](https://mingyanginfo.com)

站点主体是纯静态页面，构建时导出为 HTML、由 Cloudflare Workers 边缘直接分发；只有留言一条链路是动态的，由同一个 Worker 里的短脚本做校验后写入 D1。

## 页面

- **首页 `/`**：一条完整的叙事线——Hero 品牌主张 → 关于（含伙伴 logo 墙）→ 关键数字 → 产品线（Monitus / 学桥镜像布局）→ 技术架构 → 联系我们；右下角另有一个可关闭的展览入口。各板块用 `.section-fade` 整块渐入渐出衔接。
- **团队页 `/team`**：创始团队名单，数据与个人主页同源。
- **成员个人页 `/{slug}`**：构建期为每位成员各生成一张静态页（如 `/ydy`），玻璃顶栏 + 不对称栅格，PREV / NEXT 环形切换；未知 slug 走全局 404。
- **留言接口 `POST /api/contact`**：先过 Cloudflare Turnstile（进站），提交时再过 reCAPTCHA 兜底，通过后写入 D1 的 `messages` 表；静态资产未命中时才会进 Worker 脚本。

## 技术栈

- **零运行时框架**：Next.js 15（App Router，`output: "export"`）构建期把每个路由导出成静态 HTML，线上没有 Node 进程，首屏是边缘缓存命中的纯静态文件。
- **样式**：Tailwind CSS v4，通过 `@theme inline` 把 CSS 变量映射成工具类，颜色/间距全部走 `app/globals.css` 里的 token，切主题只是换一套变量。
- **字体自托管**：`@fontsource` 把 Noto Serif SC / Instrument Serif / IBM Plex Mono 打进产物，运行时不去 Google Fonts 拉字，避免国内访问抖动，也保证字形稳定。
- **边缘侧**：Cloudflare Workers 静态资产（`out/`）+ `worker/index.ts` + D1；`public/_headers` 给静态资源配了缓存与安全响应头（CSP 之外的 nosniff、Referrer-Policy、X-Frame-Options 等）。
- **无图标库、无 UI 库**：图标全是内联 SVG 或 simple-icons 官方路径，按 `currentColor` 着色，减少依赖也更容易和黑白灰体系统一。

## 目录结构

```
app/            页面与全局样式（globals.css 为样式唯一来源）
components/     页面区块与交互组件（每个文件只负责一个区块）
data/team.ts    团队成员数据唯一来源（姓名、slug、头像、简介）
public/         静态资源：团队头像、伙伴 logo（亮/暗两套）、响应头 _headers
worker/         Cloudflare Worker 脚本（/api/contact）
tools/          辅助脚本（查留言 view-messages.mjs、占位头像 placeholder-avatars.ps1）
DESIGN_SPEC.md  设计规范（新增页面必须遵循：配色、字体、主题切换方式）
```

- **数据单一来源**：团队信息只在 `data/team.ts` 写一次，首页名单、`/team`、个人页、`generateStaticParams` 都读它，避免多处改漏。
- **样式单一来源**：颜色、圆角、按钮材质、动效曲线集中在 `globals.css`，组件里不写死色值，换主题时才不会漏。
- **`_source/`**：原始设计素材（logo 矢量稿、动画稿、文档原稿），被 `.gitignore` 忽略，只留本地备份。

## 设计要点

完整规范见 [DESIGN_SPEC.md](DESIGN_SPEC.md)，下面是几个有意的设计取舍：

- **克制的视觉语言**：全站以黑白灰为主，**唯一强调色是品牌蓝 `--accent: #1d67ea`**；禁止紫色渐变、彩虹色、大面积高饱和块和渐变大字。层级靠字号、字重、颜色区分。
- **三套字体分工**：Noto Serif SC 撑中文大标题与人名；Instrument Serif 做拉丁装饰词与数字大字；IBM Plex Mono 做小标签、按钮与 meta 信息（字距拉开到 0.2–0.3em）。全部 `@fontsource` 自托管，运行时零外链字体。
- **亮/暗双主题**：默认亮色，`.dark` 切暗色，偏好存 `localStorage("theme")`；首帧有防闪烁脚本，切换带 0.6s 过渡。
- **动效偏慢而自然**：统一 `cubic-bezier(0.16, 1, 0.3, 1)`，时长 0.3–1.15s。进场用 `.rise` 错落延迟；滚动显现用 CSS scroll-driven `.reveal`（渐进增强）；**板块间**用 `.section-fade` + `section-fade.tsx`（IntersectionObserver 切换 `.is-in`，淡入上浮 + 轻微模糊，无 JS 时内容直接可见）；全站完整保留 `prefers-reduced-motion` 降级。
- **手写质感细节**：全局噪点 `.grain`、精细网格 `.bg-grid`（径向渐隐）、单屏至多一个环境光斑 `.ambient`、导航级液态玻璃 `.glass`；发丝线分隔、微浮雕按钮（顶部内高光 + 按下下沉）、不位移的悬停反馈。
- **首页叙事编排**：Hero 打出品牌主张；产品线按 Monitus / 学桥镜像布局；Monitus 章节带 `terminal-demo` 命令行演示窗——滚到可视区自动输入命令、逐行输出检测结果（SSR 先输出完整内容，水合后再"武装"成待播放，不会闪烁）；伙伴 logo 墙支持亮/暗两套素材与滚动动效；技术架构用 simple-icons 官方路径内联、`fill=currentColor`。
- **团队与个人页**：成员数据唯一来源 `data/team.ts`；`/{slug}` 构建期静态生成，PREV/NEXT 按数组顺序环形切换，玻璃顶栏 + 照片 5 / 文字 7 的不对称栅格。
- **访问与交互细节**：右下角「创享媒体大赛入围作品」入口可关闭并记入 `localStorage`（改 key 可重新露出）；联系表单先常显 Turnstile（低风险自动通过），失败才回退到国内可访问镜像的 reCAPTCHA v2；按钮/图标按钮命中区用伪元素外扩到 44px 保证好点。

## 本地开发

```bash
npm install
npm run dev        # 开发服务器（本环境可能卡在 Starting…，改用下面的 preview）
npm run preview    # wrangler dev，http://127.0.0.1:8787
npm run build      # 静态导出到 out/
```

- **本地视觉验证走 `preview`**：`wrangler dev` 会同时起静态资产和 Worker 脚本，行为与线上一致；`next dev` 在本机可能起得来但请求不返回。
- **构建产物可丢**：`.next/`、`out/` 都是派生物，删掉重跑即可，不参与版本管理。
- **留言调试**：`npm run preview` 后填一条表单，再用 `tools/view-messages.mjs`（或根目录的 `查看留言.cmd`）直接看 D1 里的记录。
- **旧产物备份**：本机构建前会把 `.next` / `out` 改名成 `.next.old-*` / `out.old-*` 备份（规避导出时的文件占用冲突），这些目录已被 `.gitignore` 忽略，随时可删。

## 部署

部署由**本地**触发，Git 推送不会自动上线（仓库无 CI）：

```bash
npm run deploy     # = next build && wrangler deploy
```

- **为什么在本地**：部署脚本把本地构建出的 `out/` 和 `worker/index.ts` 直接交给 wrangler 上传，全程不经过 GitHub；`git push` 只是同步源码。
- **部署配置不进仓库**：`wrangler.jsonc`（D1 `database_id`、`www` 路由、`keep_vars`）、`.dev.vars`、`.wrangler/` 只留本地，通过 `.gitignore` 排除。
- **域名绑定**：主域 `mingyanginfo.com` 是 Workers Custom Domain；`www` 没有单独绑定，而是靠 `wrangler.jsonc` 的路由把 `www.mingyanginfo.com/*` 指到同一个 Worker（此前没绑导致 522）。
- **密钥**：`TURNSTILE_SECRET_KEY` 等用 `wrangler secret put` 写进 Worker，不落文件；`keep_vars: true` 防止重新部署时被清掉。
- **响应头**：`public/_headers` 在构建时复制到 `out/` 根目录，随部署一起生效。

> 注意：`package.json`、`package-lock.json`、`next.config.ts`、`tsconfig.json`、`postcss.config.mjs` 及 `wrangler.jsonc` 属于本地构建/部署配置，已被 `.gitignore` 忽略、不在仓库内。新环境克隆后需从维护者处补齐这些文件再安装构建。

## 维护约定

- **新增成员**：只改 `data/team.ts`，头像放 `public/team/拼音.png`，个人页路径取姓名拼音首字母（如羿德钰 → `/ydy`）；占位头像可用 `tools/placeholder-avatars.ps1` 生成（记得把新人同步进该脚本）。
- **导航链接**：子页面跳回首页区块必须带 `/#` 前缀（如 `/#contact`），否则会变成相对子页面解析。
- **主题切换**：统一用 `components/theme-toggle.tsx`，不要另写开关。
- **新页面**：先读 [DESIGN_SPEC.md](DESIGN_SPEC.md)，复用现有 token、`.btn` / `.ui-icon-btn` 等材质类，禁止写死色值或另起配色。
- **提交前**：`git status` 应只看到源码改动；若出现 `.next.old-*` / `out.old-*` / `preview-assets/` 之类，说明该删的产物又冒出来了。
