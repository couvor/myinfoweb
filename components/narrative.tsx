export default function Narrative() {
  return (
    <section id="about" aria-label="关于明旸信息" className="relative">
      <div className="mx-auto max-w-[1440px] px-6 py-28 lg:px-12 lg:py-44">
        <div className="reveal mb-16 flex items-center gap-4 font-mono text-[11px] tracking-[0.32em] text-dim">
          <span className="text-accent-soft">01</span>
          <span className="h-px w-12 bg-line-strong" />
          ABOUT
        </div>

        <div className="grid gap-16 lg:grid-cols-12">
          <p className="reveal font-serifcn text-[clamp(1.65rem,3vw,2.65rem)] font-semibold leading-[1.75] lg:col-span-7">
            明旸信息是一家立足西安的人工智能软件公司，围绕
            <span className="text-accent-soft">软件供应链安全</span>与
            <span className="text-accent-soft">教育辅助</span>
            两条产品线持续研发。
          </p>

          {/* 创始团队与产品布局信息暂时下线：保留栅格位置，整块留白 */}
          <div className="lg:col-span-5 lg:col-start-8" aria-hidden />
        </div>
      </div>
    </section>
  );
}
