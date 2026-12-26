import { fieldNotes } from "./field-notes";
export interface BlogSection {
  heading: string;
  paragraphs: string[];
  code?: {
    lang: string;
    snippet: string;
  };
  callout?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  tags: string[];
  summary: string;
  editorPick?: boolean;
  featured?: boolean;
  sections: BlogSection[];
}

export const blogPosts: BlogPost[] = [
  ...fieldNotes,
  {
    slug: "monitus-ai-software-supply-chain-security",
    title: "墨鉴（Monitus）：AI 驱动的软件供应链安全检测架构与实践",
    subtitle: "基于华为 Ascend NPU 与微调千问大模型，构建规则 + AI 双引擎的全方位供应链安全防线",
    category: "系统架构",
    date: "2026-12-25",
    readTime: "12 min",
    author: "羿德钰",
    tags: ["墨鉴", "Monitus", "软件供应链安全", "Ascend NPU", "SBOM"],
    summary:
      "墨鉴（Monitus）是明旸信息开源的 AI 驱动软件供应链安全检测工具。本文深入剖析其五层解耦架构、多语言依赖图谱归一解析、规则+微调千问（Qwen）双引擎恶意代码检测原理、Ascend NPU（CANN/MindSpore）推理抽象以及六维安全态势量化模型。",
    editorPick: true,
    featured: false,
    sections: [
      {
        heading: "为什么打造墨鉴：从“查黑名单”到“看懂代码意图”",
        paragraphs: [
          "现代软件开发几乎都建立在开源组件之上——一个普通的 Web 项目，往往直接或间接依赖成百上千个第三方包。过去，安全工具主要靠“查黑名单”或“正则关键词匹配”来找问题，就像机场安检只认固定外形的违禁品。一旦攻击者把恶意代码用 Base64 编码藏起来、拆成几段动态拼接（比如 `eval(base64.b64decode(...))`），或者伪装成正常的网络请求，传统规则就会直接漏过去。",
          "另一方面，如果把整个项目的源码全部丢给通用大模型去读，不仅速度慢、成本高，模型还容易“过度联想”产生大量误报。因此，墨鉴（Monitus，命令行工具叫 `scg`）采用了「规则初筛 + AI 精判」的双引擎思路：先用确定性的规则把明显的依赖漏洞和可疑代码圈出来，再把真正可疑的代码片段交给微调过的千问（Qwen）大模型去“读懂意图”，既快又准。",
        ],
        callout:
          "开源地址：https://github.com/xamyinfo/monitus — 支持无需 NPU 硬件的离线规则模式，也支持华为 Ascend NPU（CANN 8.0+ / MindSpore）加速推理。",
      },
      {
        heading: "第一步：把五花八门的依赖文件翻译成“同一张图”",
        paragraphs: [
          "不同编程语言记录依赖的方式完全不同：Python 常用 `requirements.txt` 或 `pyproject.toml`（版本号遵循 PEP 440 规范），前端用 `package-lock.json` 或 `pnpm-lock.yaml`（遵循 SemVer 语义化版本），Java 用 `pom.xml`，Go 用 `go.mod`，Rust 用 `Cargo.lock`。如果每种语言都单独写一套扫描逻辑，维护成本会非常高。",
          "墨鉴的 `parsers/` 解析层就像一个“多语言翻译官”，把这些格式各异的文件统一转换成一张标准的「依赖关系图谱（Dependency Graph IR）」——上面清楚记录了每个包是谁引入的（直接依赖还是间接传递依赖）、具体锁定了哪个版本。拿到这张图后，后面的扫描器就不用再关心项目是用什么语言写的了。",
          "基于这张图，三个基础扫描器会同步工作：1）`scanners/dependency` 对照 OSV 和 NVD 两大权威漏洞库，精准算出当前版本有没有已知 CVE 漏洞；2）`scanners/license` 按照企业设定的「允许 / 警告 / 禁止」三级规则，检查有没有不合规的开源协议（比如强传染性的 GPL 协议）；3）`scanners/sbom` 自动生成 CycloneDX 或 SPDX 格式的软件物料清单（相当于软件的“成分说明书”，方便合规审计与交付）。",
        ],
      },
      {
        heading: "第二步：规则初筛 + 微调大模型，揪出隐藏的恶意代码",
        paragraphs: [
          "在 `scanners/malware` 中，墨鉴把恶意代码检测拆成了“粗筛”和“精判”两步。粗筛阶段，系统会快速扫一遍代码里的敏感行为——比如有没有偷偷读取系统环境变量（可能窃取密钥）、有没有调用 `subprocess` 执行隐藏命令、有没有把数据往未知外网地址发送。这一步能把 90% 以上正常的业务代码直接放行，只留下少量“看着可疑”的代码片段。",
          "精判阶段，系统会把这些可疑片段连同它前后的调用上下文打包，交给在华为 Ascend NPU 上运行的微调千问（Qwen）大模型。模型受过专门的供应链安全语料训练，能够分辨“这是正常的日志上报”还是“这是隐蔽的后门、挖矿木马、敏感数据窃取、高度混淆代码、反弹 Shell 或本地提权”，从而大幅减少误报。",
        ],
        code: {
          lang: "bash",
          snippet: `# 1. 基础安装（内置 Mock 引擎，普通电脑无需 NPU 硬件即可体验）
pip install -e .

# 2. 生成默认配置文件（可自定义许可证策略与模型参数）
scg config-init

# 3. 一键扫描项目，同时输出漏洞、许可证、SBOM 与态势评分
scg scan ./your-project`,
        },
      },
      {
        heading: "第三步：Ascend NPU 推理层与“无硬件也能跑”的降级设计",
        paragraphs: [
          "为了让墨鉴既能在国产算力底座上高效运行，又方便普通开发者在本地电脑上使用，我们把模型推理单独抽成了 `inference/` 层。在配备华为 Ascend NPU（CANN 8.0+ 与 `torch_npu` 2.5+ / MindSpore）的服务器上，它可以开启硬件加速，批量吞吐大量代码切片。",
          "而在没有 NPU 硬件的普通笔记本或标准 CI 构建机上，墨鉴会自动切换到规则引擎 + Mock 推理模式。开发者不需要折腾复杂的驱动环境，5 分钟就能跑通第一次扫描，把基础的漏洞和许可证检查先接入团队的日常开发流程。",
        ],
      },
      {
        heading: "第四步：A–F 安全态势评分与多格式报告输出",
        paragraphs: [
          "光给出一堆漏洞编号，团队往往不知道项目整体到底安不安全。为此，`scanners/posture` 设计了一套六维安全态势评估模型，从「依赖健康度、维护者信任度、更新频率、代码质量、安全实践、已知安全事件」六个角度综合打分，直接给出像成绩单一样的 A–F 综合评级。",
          "最后，编排层（`orchestrator`）把所有结果汇总给 `reporters/` 报告层，支持导出 JSON、HTML、Markdown 和 SARIF 四种格式：其中 SARIF 是行业通用的静态分析报告格式，可以直接对接 GitHub Code Scanning 在提交代码时自动拦截高危变更；同时，墨鉴还自带了 FastAPI Web 服务与可视化仪表盘，打开浏览器就能直观查看所有项目的安全态势。",
        ],
      },
    ],
  },
  {
    slug: "monitus-edge-observability-architecture",
    title: "Monitus 边缘可观测性架构演进：从单点采集到毫秒级全局聚合",
    subtitle: "如何在低开销约束下构建面向分布式节点的高频指标采集与实时告警链路",
    category: "系统架构",
    date: "2026-12-18",
    readTime: "8 min",
    author: "羿德钰",
    tags: ["Monitus", "Rust", "边缘计算", "可观测性"],
    summary:
      "在边缘节点资源受限的场景下，传统的全量日志与指标上报往往带来不可接受的带宽与 CPU 开销。本文分享 Monitus 在本地环形缓冲、增量压缩与边缘聚合上的工程实践。",
    featured: true,
    sections: [
      {
        heading: "为什么需要重新设计边缘采集器",
        paragraphs: [
          "在典型的多区域部署中，边缘节点往往分布在不同网络环境的轻量实例上。传统 Agent 采用固定周期全量拉取或无节制推送，在网络抖动时极易引发内存积压与尾延迟飙升。",
          "我们在 Monitus 中确立了三条核心原则：采集路径零动态内存分配、本地环形队列有界降级、以及基于时间窗口的增量编码。",
        ],
        callout:
          "核心指标：单节点常驻内存控制在 12MB 以内，P99 采集延迟低于 0.4ms。",
      },
      {
        heading: "环形缓冲与无锁采样",
        paragraphs: [
          "为了避免采集线程与上报线程之间的锁竞争，我们采用了单生产者单消费者（SPSC）环形缓冲区。采样器仅向预分配槽位写入固定长度的指标快照，上报协程按批异步消费。",
        ],
        code: {
          lang: "rust",
          snippet: `pub struct MetricSlot {
    pub timestamp_ns: u64,
    pub cpu_permille: u16,
    pub mem_used_kb: u32,
    pub net_rx_bytes: u64,
}

#[inline]
pub fn record_sample(ring: &mut SpscRing<MetricSlot>, slot: MetricSlot) {
    // 队列满时覆盖最旧样本，保证采集路径永不阻塞
    ring.push_overwrite(slot);
}`,
        },
      },
      {
        heading: "增量聚合与优雅降级",
        paragraphs: [
          "当上游网关不可达时，节点会自动切换至本地降采样模式：将 1 秒粒度自动折叠为 10 秒均值与极值对，确保断网恢复后不会出现“惊群效应”式的补传风暴。",
        ],
      },
    ],
  },
  {
    slug: "static-first-web-on-cloudflare-workers",
    title: "Static-First 与边缘渲染：明旸官网的零冷启动实践",
    subtitle: "结合 Next.js 静态导出与 Cloudflare Workers 实现全球毫秒级首屏响应",
    category: "前端性能",
    date: "2026-12-05",
    readTime: "6 min",
    author: "张明旸",
    tags: ["Next.js", "Cloudflare Workers", "性能优化"],
    summary:
      "企业官网与技术文档并不需要复杂的服务端状态。通过 Static-First 架构将 HTML 与资源预编译至边缘节点，同时保留轻量 API 处理动态交互，兼顾极致速度与可维护性。",
    featured: true,
    sections: [
      {
        heading: "静态导出与动态边界的划分",
        paragraphs: [
          "在明旸信息官网的架构中，95% 以上的页面内容属于低频变更的展示型内容。通过 Next.js 的 `output: \"export\"` 模式，我们在构建期即可生成完整的静态 HTML 与预加载资源。",
          "对于留言表单等少量动态请求，则由独立的轻量 Worker 接口承接，避免了全站 SSR 带来的冷启动与运维复杂度。",
        ],
      },
      {
        heading: "字体子集化与视觉稳定性",
        paragraphs: [
          "中文衬线字体体积通常较大，我们通过按需加载与系统字体回退栈（`Noto Serif SC` + `Songti SC`）配合 CSS `font-display: swap`，在保证排版质感的同时将首屏 CLS 控制在 0.01 以下。",
        ],
      },
    ],
  },
  {
    slug: "llm-gateway-routing-and-fallback",
    title: "多模型推理网关的路由与熔断策略设计",
    subtitle: "面向高可用 AI 应用的延迟感知调度、语义缓存与自动降级机制",
    category: "AI 基础设施",
    date: "2026-11-21",
    readTime: "9 min",
    author: "刘浩",
    tags: ["LLM Gateway", "高可用", "调度算法"],
    summary:
      "单一模型供应商的限流或波动会直接影响上层业务体验。本文介绍我们在内部推理网关中实现的健康度评分、首字延迟（TTFT）感知路由及分级熔断方案。",
    featured: true,
    sections: [
      {
        heading: "延迟感知的加权路由",
        paragraphs: [
          "传统的轮询策略无法应对不同模型在高峰期的响应差异。网关会实时统计各上游通道最近 60 秒的 TTFT（Time To First Token）与错误率，动态调整权重。",
        ],
        code: {
          lang: "typescript",
          snippet: `export function computeRouteScore(ttftMs: number, errorRate: number): number {
  if (errorRate > 0.15) return 0; // 触发熔断阈值
  const latencyFactor = Math.max(0.1, 1 - ttftMs / 3000);
  return latencyFactor * (1 - errorRate * 2);
}`,
        },
      },
      {
        heading: "半开探测与平滑恢复",
        paragraphs: [
          "当某条链路触发熔断后，网关会在冷却窗口期后放行 5% 的探测流量。只有连续多次探测成功且 TTFT 回归正常区间，才会逐步恢复其正常权重。",
        ],
      },
    ],
  },
  {
    slug: "zero-downtime-schema-migration",
    title: "生产环境零停机数据库 Schema 变更指南",
    subtitle: "Expand-and-Contract 模式在高频写入业务中的落地细节",
    category: "工程实践",
    date: "2026-11-04",
    readTime: "7 min",
    author: "陈镜宇",
    tags: ["PostgreSQL", "数据库", "发布工程"],
    summary:
      "直接对大表执行破坏性 DDL 往往导致锁表与线上故障。我们总结了一套标准化的四步变更流程，确保应用新旧版本共存期间的数据一致性与服务连续性。",
    featured: true,
    sections: [
      {
        heading: "Expand-and-Contract 四步法",
        paragraphs: [
          "1. Expand：新增可空字段或新表，不删除旧结构；2. Dual-Write：应用层同时写入新旧字段并异步回填历史数据；3. Switch：验证数据一致后切换读路径；4. Contract：确认旧版本下线后清理冗余列。",
        ],
        callout:
          "任何涉及索引创建的迁移，在 PostgreSQL 中务必使用 `CREATE INDEX CONCURRENTLY`，避免阻塞线上读写。",
      },
    ],
  },
];

export const blogCategories = [
  "全部",
  ...Array.from(new Set(blogPosts.map((p) => p.category))),
];
