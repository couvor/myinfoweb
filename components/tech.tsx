import { Scene } from "./pencil-scene";
import { blogPosts } from "@/data/blog";
import ScanJourney from "./scan-journey";

export default function Tech() {
  return (
    <section id="tech" aria-label="技术架构" className="section-fade relative overflow-clip">
      <div
        aria-hidden
        className="ambient right-[-16vw] top-[30%] h-[46vh] w-[52vw] bg-accent opacity-[0.09]"
      />
      <div className="relative mx-auto max-w-[1440px] px-6 pt-28 pb-16 lg:px-12 lg:pt-44 lg:pb-24">
        <div className="reading-spread">
        <div>
        <div className="mb-14 flex items-center gap-4 font-mono text-[12px] tracking-[0.32em] text-dim">
          <span className="text-accent-soft">03</span>墨鉴的技术架构
          <span className="h-px w-12 bg-line-strong" />
        </div>

        <h2 className="font-serifcn text-[clamp(2.4rem,5.4vw,4.8rem)] font-black leading-[1.15]">
          规则 <span className="font-serif italic font-normal text-accent-soft">×</span> AI
          双引擎
        </h2>
        <p className="mt-7 max-w-xl text-[14.5px] leading-[2] text-mute">
          锁文件能告诉我们项目用了哪个版本，却无法单独解释一段代码为什么发起网络请求。墨鉴把这两个问题分开处理，分别给出版本比对结果和需要进一步复核的代码线索。
        </p>

        </div>
        <Scene name="library" />
        </div>
        {/* 双引擎对照 */}
        <div className="engine-cards mt-20 grid gap-6 md:grid-cols-2">
          <div className="engine-card">
            <h3 className="mt-5 font-serifcn text-2xl font-semibold">
              静态规则引擎
            </h3>
            <p className="mt-4 max-w-md text-[13.5px] leading-[1.95] text-mute">
              先核对版本是否落在已知漏洞的影响范围内，再按项目策略检查许可证。开发者可以回到具体组件和规则，逐条复查命中原因。
            </p>
            <ul className="mt-8 space-y-2.5 font-mono text-[12px] tracking-[0.16em] text-dim">
              <li>无需 NPU 即可执行规则检查</li>
              <li>--no-ai 纯规则模式</li>
              <li>每一项结果可追溯、可复核</li>
            </ul>
          </div>
          <div className="engine-card engine-card-ai">
            <h3 className="mt-5 font-serifcn text-2xl font-semibold">
              AI 语义研判
            </h3>
            <p className="mt-4 max-w-md text-[13.5px] leading-[1.95] text-mute">
              一条网络请求可能用于正常的日志上报。模型结合调用前后的代码，辅助判断请求的目的和数据去向，供开发者复核。未启用真实模型时，模拟推理仅用于流程演示。
            </p>
            <ul className="mt-8 space-y-2.5 font-mono text-[12px] tracking-[0.16em] text-dim">
              <li>华为昇腾 NPU 硬件加速</li>
              <li>微调千问（Qwen）大模型</li>
              <li>CANN 8.0+ · MindSpore / MindNLP</li>
            </ul>
          </div>
        </div>

        <ScanJourney />

        <div className="journal-shelf">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><h2 className="font-serifcn text-3xl font-semibold">明旸技术博客</h2><p className="-mt-1 text-[14px] tracking-wide text-mute">以技术连接未来，用智能创造价值</p></div>
            <a className="link-slide text-sm text-accent-soft" href="/tech">按分类查找文章</a>
          </div>
          {blogPosts.slice(0, 3).map(post => (
            <details key={post.slug} className="home-note">
              <summary className="journal-entry">
                <time dateTime={post.date}>{post.date}</time>
                <span>{post.title}</span>
                <small>{post.readTime}　<b aria-hidden>＋</b></small>
              </summary>
              <article>
                <p>{post.summary}</p>
                {post.sections.map(part => (
                  <section key={part.heading}>
                    <h3>{part.heading}</h3>
                    {part.paragraphs.map(text => <p key={text}>{text}</p>)}
                    {part.callout && <blockquote>{part.callout}</blockquote>}
                    {part.code && <pre><code>{part.code.snippet}</code></pre>}
                  </section>
                ))}
              </article>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
