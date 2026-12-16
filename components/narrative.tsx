import Partners from "./partners";

export default function Narrative() {
  return (
    <section id="about" aria-label="关于明旸信息" className="relative">
      <div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-12 lg:py-28">
        <div className="about-grid">
          <div className="about-copy">
            <div className="reveal mb-12 flex items-center gap-4 font-mono text-[12px] tracking-[0.32em] text-dim">
              <span className="text-accent-soft">01</span>
              <span className="h-px w-12 bg-line-strong" />
              ABOUT
            </div>

            <p className="reveal max-w-[58rem] font-serifcn text-[clamp(1.65rem,3vw,2.65rem)] font-semibold leading-[1.75]">
              明旸信息是一家立足西安的人工智能软件公司，围绕
              <span className="text-accent-soft">软件供应链安全</span>与
              <span className="text-accent-soft">教育辅助</span>
              两条产品线持续研发。
            </p>
          </div>

          <div className="about-partners">
            <Partners />
          </div>
        </div>
      </div>
    </section>
  );
}
