# 明旸信息 设计规范（供登录页 / 其他页面保持一致性）

> 给实现 agent 的指令：新页面必须复用本项目的设计系统。若在同一个 Next.js 项目中，直接 `import "./globals.css"` 并使用下述类名与变量，禁止自行另起配色或字体。若为独立项目，按本文件复刻 tokens。

## 1. 技术基座

- Next.js (App Router) + Tailwind CSS v4（`@theme inline` 映射 CSS 变量）
- 字体：`@fontsource` 自托管（Noto Serif SC 600/900、Instrument Serif 400+italic、IBM Plex Mono 400/500），**禁止**运行时拉取 Google Fonts
- 全局样式唯一来源：`app/globals.css`

## 2. 主题系统（必须支持）

- 亮色为默认；`<html>` 加 `.dark` 类切换暗色，偏好存 `localStorage("theme")`
- 首帧防闪烁脚本（放在 `<body>` 第一个子元素）：

```js
(function(){try{var t=localStorage.getItem("theme");var dark=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(dark)document.documentElement.classList.add("dark");}catch(e){}})()
```

- `<html lang="zh-CN" suppressHydrationWarning>`；切主题的过渡：`body { transition: background-color .6s ease, color .6s ease }`

## 3. 色彩（CSS 变量，勿用写死的色值）

| 变量 | 亮色（默认） | 暗色（.dark） | 用途 |
|---|---|---|---|
| `--bg` | `#f4f1ea` | `#0a0a0c` | 页面背景 |
| `--fg` | `#17171b` | `#eceae4` | 主文字 |
| `--mute` | `#63636b` | `#90909a` | 次要文字 |
| `--dim` | `#9a9aa1` | `#5a5a63` | 弱化文字/标签 |
| `--surface` | `#e7e3d9` | `#1d1d23` | 节点/填充 |
| `--line` | `rgb(23 23 27 / .1)` | `rgb(236 234 228 / .08)` | 发丝线 |
| `--line-strong` | `rgb(23 23 27 / .24)` | `rgb(236 234 228 / .18)` | 分割线/边框强调 |
| `--accent` | `#1d67ea` | `#1d67ea` | 唯一品牌蓝（按钮/强调） |
| `--accent-soft` | `#1a5adf` | `#6ea8ff` | 悬停/浅强调 |

**Tailwind 工具类**（v4 自动生成）：`bg-bg` `text-fg` `text-mute` `text-dim` `border-line` `border-line-strong` `bg-surface` `bg-accent` `text-accent-soft` 等。

硬性规则：黑白灰为主，**全站唯一 accent = 品牌蓝**；禁止紫色渐变、彩虹色、大面积高饱和色块、大渐变文字。

## 4. 字体排印

- `font-serifcn`（Noto Serif SC）— 中文大标题、人名、品牌文字；`font-black`(900) 或 `font-semibold`(600)
- `font-serif`（Instrument Serif）— 拉丁装饰词、数字大字、斜体点缀（如 `italic`）
- `font-mono`（IBM Plex Mono）— 小标签、按钮、meta 信息：10.5–12px、`tracking-[0.2em]~[0.3em]`、常配 `text-dim`
- 正文 `font-sans`（系统栈）13.5–15px、`leading-[1.8]~[2]`、`text-mute`
- 层级靠字号/字重/颜色区分，标题可到 clamp(2.5rem, 6vw, 5.4rem)

## 5. 组件基准

**按钮**（用现成类 `.btn` `.btn-primary` `.btn-ghost`；2026-12-15 起材质与学桥子站对齐）：
- 圆角 `var(--radius-btn)` = 6px，顶部内高光 `inset 0 1px 0 var(--bevel)`（微浮雕）；mono 13px、`tracking-[0.08em]` 不变
- hover（仅 `hover:hover and pointer:fine`）：`fg` 4% 淡底 + 边框偏向品牌蓝 `color-mix(accent 50%, line-strong)`，**不再位移**
- 按下：`translateY(1px)` + `var(--press)` 内阴影，时长 0.06s
- primary：`--accent` 实底 + 白字，hover 向亮混 12% 白 + 柔光 `0 6px 20px -8px accent/60`，按下向暗混 12% 黑
- ghost：`fg` 14% 细线框，hover 淡底 + 边框偏蓝（不再用内侧蓝色大光晕）
- 焦点环 2px `--accent`；禁用 `opacity .5`；时长统一 0.22s `cubic-bezier(0.22,1,0.36,1)`

**小按钮**（导航/工具栏的图标与文字控件，统一样式来源）：
- `.ui-icon-btn` — 36×36 图标按钮（主题切换、GitHub 等）
- `.ui-pill-btn` — 高 36 文字胶囊（登录、返回等），mono 12px `tracking-[0.2em]`
- `.ui-menu-btn` — 40×40 移动端汉堡键，静止无描边、悬停浮出方形底
- 三者与 `.btn` 同一套材质：圆角 `--radius-btn`、内高光 bevel、hover 边框偏 accent + `fg` 4% 底、按下下沉 + press；键盘焦点 2px `--accent` outline；禁用 `opacity .5`。视觉尺寸不变，命中区用 `::after` 外扩到 44px；禁止写死色值或另起圆角。

**方角主按钮状态**：提交类按钮 loading 用 `.btn-slot` + `.btn-spin` 占位，宽度不跳。

**表单/输入框**（登录页核心，须按此风格新建）：
- 容器：方角（2px）、`bg-transparent`、`border border-line`、`focus: border-accent-soft` + `box-shadow: 0 0 0 3px rgb(29 103 234 / .15)`
- Label：mono 10.5px `tracking-[0.3em] text-dim`；错误提示：mono 11px（可用 `#e5484d` 唯一例外色）
- 表单卡：`border border-line bg-bg rounded-2xl shadow-[0_28px_90px_rgb(23_23_27/0.14)]`（亮色默认投影；暗色用 `rgb(0_0_0/0.34)`），宽度 ≤ 420px 居中

**卡片/浮窗**：发丝边框 + `bg-bg`（或玻璃 `.glass`）+ 大柔和阴影，圆角 `rounded-lg~2xl`

**图标**：不用图标库；内联 SVG `stroke="currentColor" strokeWidth={1.6}`（参考 navbar 的主题切换按钮）；GitHub 用官方 mark path（见 `components/navbar.tsx`）

## 6. 纹理与氛围（克制使用）

- `.grain` 全局噪点覆盖层（layout 中已有，勿重复添加）
- `.bg-grid` 精细网格（配 `[mask-image:radial-gradient(...)]` 渐隐）
- `.ambient` 环境光斑：`bg-accent` + `blur(110px)`，opacity 8–13%，每屏最多一个
- `.glass` 液态玻璃（导航级元素专用，勿用于普通卡片）
- `.text-outline` 空心大字（背景装饰）

## 7. 布局

- 容器：`mx-auto max-w-[1440px] px-6 lg:px-12`；分区留白 `py-28 lg:py-44`
- 不对称栅格 `grid lg:grid-cols-12`（如 7/5 分栏），避免所有区块同宽对齐
- 登录页建议：液态玻璃表单卡居中 + 背景网格 + 单个 accent 光斑 + 左上角 logo（`/logo-icon.svg` + 明旸信息 serifcn 17px + MINGYANGINFO mono 10px）

## 8. 动效

- 缓动统一 `cubic-bezier(0.16, 1, 0.3, 1)`；时长 0.3–1.15s；偏慢、自然
- 进场：`.rise`（错落延迟 `.rise-2~5`）；滚动显现：`.reveal`（CSS scroll-driven，渐进增强）
- 板块间渐入渐出：`.section-fade` + `components/section-fade.tsx`（IntersectionObserver 切换 `.is-in`；未进入时 `opacity:0 / translateY(28px) / blur(3px)`，0.9s 过渡；`html.section-fade-ready` 由脚本添加，无 JS 时内容直接可见）
- 悬停微交互：颜色/边框/位移/下划线滑入（`.link-slide` `.name-hover`），不要弹跳缩放
- 必须保留 `@media (prefers-reduced-motion: reduce)` 全部禁用逻辑

## 9. 品牌资产

- Logo 图标：`/logo-icon.svg`（蓝色渐变网络节点，透明底）；锁屏组合 = 图标 + 「明旸信息」(serifcn 600) + `MINGYANGINFO`(mono 10px tracking .34em text-dim)
- 公司全称：西安明旸信息技术有限公司 / XI'AN MINGYANG INFORMATION TECHNOLOGY CO., LTD.

## 10. 成员个人主页（`/{slug}`）

- 路由 `app/[slug]/page.tsx`：`generateStaticParams` 在构建期为每位成员生成静态 HTML（`out/{slug}/index.html`），`dynamicParams = false`；未知 slug 走全局 404
- 数据唯一来源 `data/team.ts`：首页「创始团队」名单与个人主页共用；新增成员只改这一处 + 放头像（`public/team/拼音.png`）
- slug 规则：姓名拼音首字母缩写（羿德钰 → `ydy`），全小写、无连字符
- 版式：液态玻璃顶栏（logo 锁定组合 + 返回 + `components/theme-toggle.tsx`）；不对称栅格照片 5 / 文字 7；单个 accent 光斑 + 渐隐网格；`rise` 错落进场；发丝线资料行（职务 / 院校 / 主页）；照片 `aspect-square rounded-2xl border-line bg-surface`
- 导航：PREV / NEXT 按 `team` 数组顺序环形切换；页脚等站内锚点必须带 `/#` 前缀（子页面可跳回首页对应区块）
- `generateMetadata` 输出「姓名 · 职务 — 明旸信息」

## 11. 禁止清单

默认 Inter + 全粗体 ｜ 紫/蓝渐变大字 ｜ 玻璃拟态滥用 ｜ 图标库堆砌（Lucide/emoji）｜ 胶囊按钮泛滥 ｜ 每区块同宽卡片阵列 ｜ Trusted-by/Testimonials 模板块 ｜ 写死色值绕过主题变量 ｜ 暗色模式下直接用亮色 token
