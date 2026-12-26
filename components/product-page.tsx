import SubpageNavbar from "./subpage-navbar";
import Workshop from "./workshop";
import Footer from "./footer";

const security = [
  ["本地开发", "先弄清依赖从哪里来", "把当前清单和锁文件一同纳入检查。直接依赖通常能在项目声明中找到，间接依赖则需要沿着父组件向上追溯。记录这条路径，负责维护上游组件的人就能复现问题。"],
  ["构建检查", "把结果交给合适的人", "让构建任务保留结构化结果，同时给评审者一份易读的报告。许可证命中、版本提醒和代码复核需要不同的处理方式，建议分别指定复核人。"],
  ["版本交付", "给下一次更新留下基线", "把软件物料清单与发布版本放在一起。下一次更新时，先核对新增组件和版本变化，再回看上次保留的例外说明，确认当时的理由是否仍然成立。"],
];
const educationNotes = [
  ["上课前", "从上一次没讲完的地方开始", "先读上次记录里的具体错因，再看课后练习完成情况。如果作业已经做完，请学生讲一道代表题。能否解释关键步骤，比单看完成标记更能帮助老师安排复习时间。"],
  ["课堂中", "给判断留下一条证据", "把“掌握得还可以”换成一个可观察的动作。例如，学生能在没有提示时正确描点，却需要提醒才会检查负号。这两条信息分别对应可以继续推进和需要回看的内容。"],
  ["下课后", "把练习写成能完成的动作", "告诉学生要做哪件事、怎样检查，再给家长一段简短说明。下一次课从同一个知识点出一道变式题，看看学生换一个情境后是否仍能独立完成。"],
];

export default function ProductPage({education=false}:{education?:boolean}) {
  return <>
    <SubpageNavbar backHref={education?"/#xueqiao":"/#monitus"} backLabel="产品介绍" ariaLabel="产品体验导航"/>
    <main className="workshop">
      <div className="lab-cover">
        <div className="lab-kicker">{education?"学桥　/　教学体验":"墨鉴　/　开源工具"}</div>
        <h1>{education?"一节课结束，":"一次更新，"}<br/><em>{education?"下一节从哪开始？":"改变了哪些依赖？"}</em></h1>
        <p>{education?"从一条课堂观察出发，试着给学生留一道练习，给家长写一份小结，也给下次备课留一个问题。":"跟随一个虚构课程平台的版本更新，查看组件之间的关系，模拟一次升级，再读懂交付报告中的版本变化。"}</p>
        <a href="#try" className="btn btn-primary">开始体验 ↓</a>
      </div>
      <div id="try"><Workshop education={education}/></div>
      <section className="practice">
        <h2>{education?"把今天的记录带回下一节课":"把检查放进日常开发"}</h2>
        {(education?educationNotes:security).map(([tag,title,body])=><article key={tag}>
          <small>{tag}</small><h3>{title}</h3><p>{body}</p>
        </article>)}
      </section>
      <div className="lab-end">
        <a href={education?"/tech/lesson-observation":"/tech/reading-sbom"}>延伸阅读　↗</a>
        <a href={education?"/monitus":"/xueqiao"}>{education?"体验墨鉴":"体验学桥"}　→</a>
      </div>
    </main>
    <Footer/>
  </>;
}
