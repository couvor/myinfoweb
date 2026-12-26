const questions = [
  ["墨鉴和学桥的演示需要准备什么？","两个体验页都可以直接打开。墨鉴使用虚构的课程平台展示依赖变化，学桥使用三份数学课例演示课堂记录。无需上传项目或学生资料，刷新后恢复初始状态。"],
  ["已经有锁文件，为什么还要生成软件物料清单？","锁文件方便同一套工具重现依赖版本。软件物料清单则使用通用格式描述组件，便于不同团队交换和核对。交付时，建议同时注明清单来自源码、构建目录还是发布制品。"],
  ["本地没有昇腾设备，能先体验墨鉴吗？","可以先用规则模式核对依赖版本、许可证和物料清单。演示后端用于验证流程，不能当作真实模型的判断。需要模型复核时，再按项目文档配置推理环境。"],
  ["如何选择报告格式？","评审会上阅读，可以用 HTML。把结果放进项目文档，可以选 Markdown。需要程序继续处理时选 JSON，对接支持静态分析结果的代码平台时选 SARIF。"],
  ["老师每次课要记多少内容？","建议从三个问题开始。学生能独立完成什么？哪一步需要提示？下一次用什么题验证？补上课次和作业，就有了一条足够在下节课回看的记录。"],
  ["怎样让家长反馈更具体？","先写一个当堂表现，再说一个需要练习的步骤，最后给出一个家里就能完成的动作。例如，请孩子画出两条直线，讲讲它们为什么朝不同方向延伸。"],
  ["想交流产品或提出改进建议，应该提供什么？","可以从一次真实的使用过程写起，说明你在什么场景下想完成什么、在哪一步遇到了困难。涉及项目代码或学生资料时，请先替换掉真实名称和敏感信息。"],
];

export function Experience() {
  return <section className="experience section-fade" id="experience">
    <div className="lab-kicker">明旸体验室　/　两个可以动手试的例子</div>
    <h2>先试一次，<em>再看原理。</em></h2>
    <div className="experience-pair">
      {["墨鉴","学桥"].map((name,i)=><a key={name} href={i?"/xueqiao":"/monitus"}>
        <div className="visual-field" aria-hidden="true">
          {i ? <svg viewBox="0 0 500 240">
            {[0,1,2].map(n=><g key={n} transform={`translate(${110+n*62} ${38-n*6}) rotate(${n*12-12} 82 80)`}>
              <g className="folio" style={{animationDelay:`${n * -.9}s`}}>
                <rect width="161" height="172" rx="8"/>
                <text x="18" y="35">{["课堂记录","课后练习","家长反馈"][n]}</text>
                <path d="M18 54H143M18 70H105M18 86H132" stroke="currentColor" opacity=".4"/>
                <path className="ink-path" d="M22 134 Q52 158 77 121 T141 113" fill="none" stroke="currentColor" strokeWidth="3"/>
              </g>
            </g>)}
          </svg> : <svg viewBox="0 0 500 240">
            {[42,120,198].map((y,k)=><g key={y}>
              <path d={`M64 120 C160 120 140 ${y} 246 ${y} S354 120 436 120`} stroke="currentColor" fill="none" opacity=".48"/>
              <path className="ray-path" style={{animationDelay:`-${k}s`}} d={`M64 120 C160 120 140 ${y} 246 ${y} S354 120 436 120`} stroke="currentColor" fill="none" strokeWidth="3"/>
              <circle cx="246" cy={y} r="13" fill="currentColor"/>
              <circle cx="246" cy={y} r="21" fill="none" stroke="currentColor"/>
            </g>)}
            {[64,436].map(x=><g key={x}><circle cx={x} cy="120" r="28" stroke="currentColor" fill="none"/><circle cx={x} cy="120" r="19" fill="currentColor"/></g>)}
          </svg>}
        </div>
        <small>0{i+1}　/　{name}</small>
        <h3>{i?"一节课，三种视角":"一条依赖，两个版本"}</h3>
        <p>{i?"选一节数学课，给小满改一道作业。看看学生收到的任务与家长读到的小结有哪些区别。":"试着升级课程平台里的一个组件，沿着关系图找出随它变化的工具包，再切换三种报告视图。"}</p>
        <span className="experience-action">{i?"进入模拟课堂":"打开版本对照"} <b>↗</b></span>
      </a>)}
    </div>
  </section>;
}

export function Questions(){
  return <section className="questions section-fade" id="questions">
    <div><div className="lab-kicker">产品与使用</div><h2>常见问题</h2><a href="#contact" className="link-slide text-accent-soft">还有问题？联系我们 ↓</a></div>
    <div>{questions.map(([q,a],i)=><details key={q} name="product-help">
      <summary><small>0{i+1}</small>{q}<span aria-hidden>+</span></summary><p>{a}</p>
    </details>)}</div>
  </section>;
}
