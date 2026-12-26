import OilPaint from "./oil-paint";
import Partners from "./partners";

export default function Narrative() {
  return (
    <section id="about" aria-label="关于明旸信息" className="section-fade relative">
      <div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-12 lg:py-28">
        <div className="about-grid">
          <div className="about-copy">
            <div className="oil-label mb-12 flex items-center gap-4 font-mono text-[16px] tracking-[0.32em] text-dim">
              <span className="text-accent-soft">01</span>关于明旸
              <OilPaint motif="ink"/>
              <span className="h-px w-12 bg-line-strong" />
            </div>

            <p className="max-w-[58rem] font-serifcn text-[clamp(1.65rem,3vw,2.65rem)] font-semibold leading-[1.75]">
              明旸信息是一家立足西安的<span className="whitespace-nowrap">人工智能</span><span className="whitespace-nowrap">软件公司</span>，围绕
              <span className="text-accent-soft">软件供应链安全</span>与
              <span className="text-accent-soft">教育辅助</span>
              两条产品线持续研发。
            </p>
          </div>

          <div className="about-partners">
            <Partners />
          </div>
        </div>
        <div className="story-links">
          <a href="#monitus">
            <small>01　开发团队</small>
            <h3>这个依赖，是谁引进来的？<span>↘</span></h3>
            <p>一个没有写进项目清单的包，也可能随其他组件一起安装。墨鉴把直接依赖和间接依赖画在同一张图里，帮助开发者找到引入路径，核对版本，安排修复。</p>
          </a>
          <a href="#xueqiao">
            <small>02　家教老师</small>
            <h3>下一节课，从哪里接着讲？<span>↘</span></h3>
            <p>课堂上订正过的题，学生回家后能独立做对吗？学桥把课堂表现、作业和家长反馈放回同一节课。老师备课时，可以沿着上次的记录找到复习重点。</p>
          </a>
        </div>
      </div>
    </section>
  );
}
