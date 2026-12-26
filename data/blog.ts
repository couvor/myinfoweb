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
  {
    "slug": "windows-certificate-invisible-character-hang",
    "title": "文件夹打不开，最后竟查到网银证书上？一次离奇的 Windows 卡顿排查",
    "subtitle": "从资源管理器线程等待链一路追到 Windows 证书库里的重复 CFCA 中间证书",
    "category": "故障排查",
    "date": "2026-12-26",
    "readTime": "10 min",
    "author": "羿德钰",
    "tags": [
      "Windows",
      "故障排查",
      "证书库",
      "CFCA",
      "资源管理器"
    ],
    "summary": "电脑卡顿、文件夹打不开、游戏无法启动，顺着资源管理器的线程等待链穿过四个系统服务，最后在 Windows 证书库里找到一条名字带不可见字符的重复 CFCA 中间证书记录。清理后 29 条卡死等待链清零。",
    "editorPick": true,
    "sections": [
      {
        "heading": "事情的起因",
        "paragraphs": [
          "电脑突然卡顿、文件夹打不开，三角洲等腾讯游戏也突然无法启动，大多数人的第一反应是重启资源管理器，或者怀疑杀毒软件冲突，或者怀疑游戏文件损坏而频繁重新下载。但这一次，顺着卡顿的线索一路往下挖，穿过四个系统后台服务，最后竟然在 Windows 证书库里抓到了一个肉眼根本看不见的“隐形字符”。",
          "这台电脑是明旸信息财务的私人电脑，曾经安装了某大型股份制银行网银。排查到最后，发现同一张 CFCA（中国金融认证中心）中间证书在本机存了两条一模一样的记录，其中一条的注册表名字最前面，多了一个看不见的字符。把这两条记录清理掉之后，资源管理器里持续卡死的 29 条线程等待链瞬间清零，电脑立刻恢复流畅。"
        ]
      },
      {
        "heading": "一、 表面风平浪静，后台已经“堵成一锅粥”",
        "paragraphs": [
          "事情发生在一台明旸信息财务人员使用的Windows 11电脑上。",
          "最先出问题的是腾讯系的游戏，多款使用腾讯的wegame游戏在九月末之后突然经常无法打开（刚好是他安装网银以后的时间），但是偶尔又能正常开启。 然后是卡巴斯基——它的界面进程 `avpui.exe` 突然卡死无响应，但后台保护服务还在跑。界面重启后没多久，我们尝试打开本地文件夹，结果又卡住了。接着英伟达的Nvidia App也无法打开。",
          "翻看当天的 Windows 应用程序日志，我们发现资源管理器（`explorer.exe`）多次报错 `AppHangXProcB1`（程序挂起）。日志里的 `P6` 字段反复指向 `svchost.exe`。",
          "小知识：`svchost.exe` 是个“大管家” 在 Windows 里，几十个系统服务都共用 `svchost.exe` 这个进程名。只看日志说“卡在 `svchost.exe`”，就像只知道“堵车堵在立交桥上”， 根本不知道是哪条车道出了事故。所以必须趁着卡顿还在，去现场抓出具体的进程号（PID）。",
          "为什么 Windows 没有把资源管理器标记为“未响应”？",
          "因为 Windows 判断一个窗口是否卡死，只看负责画界面的主线程还能不能响应鼠标和键盘消息。 而“打开文件夹”这个动作，是由资源管理器里的后台线程去处理的。当时后台线程已经卡死了，连新文件夹窗口（`CabinetWClass`）都来不及创建， 但桌面和任务栏的界面线程依然畅通，所以表面上看起来一切正常。",
          "本机时间 ； 当时看到的现象 ； 接下来的判断",
          ":--- ； :--- ； :---",
          "`19:26:13` ； 桌面和任务栏窗口显示正常，没被标为挂起 ； 不能只看主窗口，改查资源管理器的全部线程",
          "`19:26:57` ； 232 个线程里，有 29 条卡在多节点等待链上 ； 按等待目标的进程号（PID）归类，找下游服务",
          "`19:29:20` ； 这 29 条等待链还在，完全没有要超时的意思 ； 顺藤摸瓜，进入下游服务进程继续采样",
          "`19:38:12` ； 28 条指向网络列表服务，1 条指向 WLAN 服务 ； 记录清理前的完整数据，方便后续对比"
        ]
      },
      {
        "heading": "二、 顺藤摸瓜：一条穿过四个系统服务的“堵车链”",
        "paragraphs": [
          "为了看清资源管理器的线程到底在等谁，我们用 PowerShell 调用了 Windows 自带的等待链遍历接口（WCT）， 把资源管理器（PID `13728`）的所有线程挨个扫描了一遍，再把目标进程号翻译成具体的服务名称。",
          "结果抓到了一条反复出现的“传话链”（括号里是 `进程号 / 线程号`）：",
          "简单来说：资源管理器里的线程在等 `netprofm`（网络列表服务）回话。但奇怪的是，此时我单独去查电脑的联网状态，却能秒出结果，说明 `netprofm` 并没有完全死机，只是部分请求被卡住了。",
          "于是我继续往 `netprofm` 下游查，结果发现了一条横跨四个系统服务的级联阻塞链：",
          "排查的服务 ； 现场看到的“堵车”情况",
          ":--- ； :---",
          "1. 网络列表服务 (`netprofm`) ； 好几条线程在等 `Wcmsvc`；还有线程 `3824` 在等 `WlanSvc`，并且手里攥着其他线程急需的锁。",
          "2. 连接管理器 (`Wcmsvc`) ； 线程 `4232` 正在苦苦等待 `WlanSvc`。",
          "3. 无线网络服务 (`WlanSvc`) ； 好几条调用都在等 `camsvc`（功能访问管理器）里的线程 `5844`。",
          "4. 功能访问管理器 (`camsvc`) ； 多个线程轮流抢同一把锁。连续采样时，拿锁的线程一直在换人，说明没有死锁，而是在疯狂干活。",
          "为什么打开本地文件夹会一路堵到 `camsvc`？",
          "看起来八竿子打不着的四个服务，在 Windows 底层其实有一条清晰的“问路链条”：",
          "1. 资源管理器（`explorer.exe`）为什么要问 `netprofm`？ 打开文件夹时，资源管理器并不是只读一下本地硬盘就完了。它需要初始化左侧导航栏（比如“网络”节点、快速访问里的网络路径/云盘同步状态），或者响应某些 Shell 扩展、安全软件的钩子。在这个过程中，后台线程会通过 COM 接口（如 `INetworkListManager`）向 网络列表服务（`netprofm`） 查询当前电脑的联网状态和网络列表。 2. `netprofm` 和 `Wcmsvc` 为什么要问 `WlanSvc`？ `netprofm` 只是一个“管列表的账房”，它自己并不直接管物理网卡，而是依赖 Windows 连接管理器（`Wcmsvc`） 来汇总当前所有有线、无线网卡的连接状态和网络切换决策。当电脑连着 Wi-Fi 时，`Wcmsvc` 又必须去问 WLAN 自动配置服务（`WlanSvc`） 获取无线网卡的实时状态和配置文件信息（现场采样中也看到 `netprofm` 的线程 `3824` 直接在等 `WlanSvc`，手里还攥着别的线程急需的锁）。 3. `WlanSvc` 为什么要问 `camsvc`？ 在 Windows 10/11 的隐私与权限架构下，读取 Wi-Fi 状态、扫描无线网络等操作往往和“位置/无线电能力”挂钩，属于受控的系统能力。`WlanSvc` 在处理这类请求时，需要通过 COM 调用向 功能访问管理器（`camsvc`） 核对应用或组件的访问权限（也就是现场看到的 `WlanSvc` 多条 COM 调用都在死等 `camsvc` 的线程 `5844`）。 4. 同步等待引发“多米诺骨牌” 这四层之间的跨进程通信大多是同步阻塞的——也就是说，上一层发出询问后，线程就会原地挂起，死等下一层回信。只要最底层的 `camsvc` 因为内部异常而迟迟不回信，上游的 `WlanSvc`、`Wcmsvc`、`netprofm` 乃至 `explorer.exe` 就会从下往上依次排队卡死。"
        ],
        "code": {
          "lang": "text",
          "snippet": "资源管理器 (13728 / 14588) ──[COM调用]──> 资源管理器 (13728 / 16916) ──[ALPC调用]──> svchost.exe (3368) [网络列表服务 netprofm]"
        }
      },
      {
        "heading": "三、 锁定元凶：9 秒吃掉近一整颗 CPU 核心",
        "paragraphs": [
          "在跨进程排查时，WCT 工具虽然能看出服务之间的等待关系，但部分跨进程调用只显示了目标进程号（`PidOnly`），没法把每一跳绝对严丝合缝地串成同一个请求。不过，CPU 时间的对比直接指明了方向：",
          "* 在 `19:32:34` 到 `19:32:43` 这短短 9 秒里，`camsvc` 的累计 CPU 时间从 `2366.69` 秒猛增到 `2375.53` 秒——净增 `8.84` 秒，几乎把一颗逻辑 CPU 核心跑满了。 * 同一时间里，上游的 `Wcmsvc` 和 `WlanSvc` 的 CPU 时间几乎纹丝不动。",
          "这就破案了：上游服务全在“干等”，真正累得气喘吁吁、疯狂空转的，是最底层的 `camsvc`。"
        ]
      },
      {
        "heading": "四、 抓出真凶：注册表里多了一个“隐形字符”",
        "paragraphs": [
          "为了看清 `camsvc`（PID `5812`）这几秒里到底在忙什么，我们用 Windows 事件跟踪（ETW）录制了约 3 秒的系统活动。按 PID `5812` 过滤后，前 12,000 条记录竟然清一色全是注册表操作。",
          "我们统计了前 1,500 条注册表事件的名字，发现同一个 40 位十六进制字符串反复出现了 13 次。拿去证书库一查，命中了一张中间 CA 证书——`CFCA SM2 OCA1`：",
          "这是一张不含私钥的公共中间证书。我们顺着路径去查本机的注册表，结果发现同一个证书竟然有两条内容一模一样的记录。下面用 `[U+200E]` 标出那个肉眼完全看不见的字符（它的正式名字叫“从左至右标记”，Left-to-Right Mark）：",
          "为什么一个看不见的字符能把系统拖垮？ 1. Windows 注册表“认死理”：在系统底层，注册表键名是按字符编码精确匹配的，不会自动忽略 `U+200E` 这种排版控制字符。正常指纹是 40 个字符，加上这个隐形字符就变成了 41 个字符。 2. 校验逻辑陷入“鬼打墙”：当 `camsvc` 在后台做签名或证书链校验、遍历 `CA\\Certificates` 目录时，遇到这个“长得像指纹、但长度不对、还有重复内容”的异常键名，极易导致指纹匹配失败或缓存失效，进而触发底层逻辑反复重枚举、反复抢锁，最终把 CPU 跑满，拖垮上游所有服务。 3. 它从哪来的？：`U+200E` 最常见于从网页、PDF 文档里复制粘贴文字时不小心带出来的。XX银行的网银管家介绍里明确写着支持安装网银证书链，个人网银UKey更新指南里也出现过 `CFCA SM2 OCA1`。结合这台电脑的使用经历，某大型股份制银行网银相关组件是这张证书的合理来源。不过由于没有保留安装当时的写入日志，无法断定具体是哪个程序把带 `U+200E` 的键名写进了注册表。"
        ],
        "code": {
          "lang": "text",
          "snippet": "HKLM\\SOFTWARE\\Microsoft\\SystemCertificates\\CA\\Certificates\n├── 9E54807E2D201E7F673DF68091FC91047C4355CC\n└── [U+200E]9e54807e2d201e7f673df68091fc91047c4355cc"
        }
      },
      {
        "heading": "五、 清理与复测：同一个进程瞬间恢复",
        "paragraphs": [
          "为了保险起见，我们先将证书导出成 `.cer` 文件备份，核对完指纹和原始字节后，把带隐藏字符的异常记录和对应的标准记录一并移除，并确认本机和当前用户的中间证书库里都不再有这个指纹。",
          "清理完后，我们没有重启资源管理器，直接对同一个进程（PID `13728`）做了一次复测，结果立竿见影：",
          "复测项目 ； 清理前 ； 清理后",
          ":--- ； :--- ； :---",
          "资源管理器 PID ； `13728` ； `13728`（同一个进程，未重启）",
          "多节点等待链 ； 28 条指向 `netprofm`，1 条指向 `WlanSvc` ； 237 个线程中 0 条，查询错误 0 次",
          "`camsvc` 的 CPU 增量 ； 约 9 秒内增加 `8.84` 秒 ； 约 4 秒内增加 `0` 秒"
        ]
      },
      {
        "heading": "六、 这次排查留下的疑问",
        "paragraphs": [
          "1. 两条证书记录是在同一次操作里一起删掉的，因此无法单独验证“只删掉带 `U+200E` 的异常键名”是否就能立刻恢复。但是我们严重怀疑，就是该服务的开发人员在粘贴时误粘错了这个不可见的字符，导致了整个等待链的瘫痪。然后他们自己也发现用不了之后，才又重新粘贴了一条格式正确的记录，然后装了该银行网银的用户就倒大霉了。 2. 清理后还没有在这台电脑上重新测试某大型股份制银行网银的后续使用情况，我们的财务后续转移到了公司电脑上进行相关工作，这个逆天的错误困扰了他整整三个月。",
          "如果你也遇到“安装网银后打开文件夹或某些操作莫名卡死”的情况，不妨跳出“重启大法”，顺着线程等待链 -> 服务 CPU 占用 -> ETW 注册表热点的思路往下查。很有可能这张证书也在其他地方祸害别人。",
          "参考资料 * 微软技术文档 · Windows 等待链遍历接口（Wait Chain Traversal） * 某大型股份制银行 · 网银管家功能介绍 * 某大型股份制银行 · 个人网银 UKey 证书更新指南（第 9 页）"
        ]
      }
    ]
  },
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
