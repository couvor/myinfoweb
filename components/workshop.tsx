"use client";

import { useEffect, useRef, useState } from "react";
import { useVisiblePlayback } from "./use-visible-playback";

const releases = [
  {name:"日历组件", version:"2.4.0", dependency:"日期工具", pinned:"1.8.2", direct:"2.4.1", next:"1.8.3", purpose:"日期工具由日历组件带入。日历组件的新版本已经更新了这项依赖，先在分支上升级日历，再验证日期选择和跨月切换。"},
  {name:"导出组件", version:"3.1.0", dependency:"表格工具", pinned:"2.0.6", direct:"3.2.0", next:"2.1.0", purpose:"表格工具随导出组件一起安装。升级到新的次版本后，选一份含中文表头和空白单元格的样表，对照升级前后的导出结果。"},
  {name:"图表组件", version:"1.7.2", dependency:"绘图工具", pinned:"4.0.1", direct:"1.8.0", next:"4.1.0", purpose:"绘图工具由图表组件引入。更新后，分别在手机和桌面上检查图例、坐标轴和缩放交互，再决定是否合并变更。"},
];

function ReleaseLab() {
  const [selected, choose] = useState(0);
  const [updated, update] = useState(false);
  const [format, change] = useState(0);
  const item = releases[selected];
  const first = updated ? item.direct : item.version;
  const second = updated ? item.next : item.pinned;
  const reports = [
    ["交付说明", "给项目负责人", `本次核对了${item.name}引入的${item.dependency}。锁定版本为 ${second}。${updated ? "依赖路径已更新，合并前仍需做功能回归。" : "建议在独立分支试升，保留本次清单作对照。"}`],
    ["组件清单", "给交付团队", `课程平台 / 直接依赖 / ${item.name} @ ${first}\n└ 间接依赖 / ${item.dependency} @ ${second}`],
    ["结构化数据", "给自动化流程", JSON.stringify({component:item.dependency, version:second, via:item.name},null,2)],
  ];
  return (
    <section className="lab-demo section-fade">
      <h2>沿着一条依赖，走到发布前。</h2>
      <p>假设一套课程平台准备发布。项目清单里只有日历、导出和图表三个组件，安装完成后却多出了三个工具包。选一个组件，看看它带进了什么。</p>
      <div className="lab-tabs">{releases.map((r,i)=><button key={r.name} aria-pressed={selected===i} onClick={()=>{choose(i);update(false)}}>{r.name}</button>)}</div>
      <div className="release-canvas">
        <div className="lab-kicker">依赖路径　/　示例项目</div>
        <div className="release-path" key={selected + String(updated)}>
          {["课程平台",item.name,item.dependency].map((label,i)=><div key={label}>
            <small>{["项目","直接依赖","间接依赖"][i]}</small>
            <b>{label}</b><code>{["project",first,second][i]}</code>
          </div>)}
        </div>
        <p>{item.purpose}</p>
        <button className="btn btn-primary" onClick={()=>update(!updated)}>{updated ? "还原原始版本" : "模拟升级 →"}</button>
        <span aria-live="polite">{updated ? `${item.pinned} → ${item.next}　待回归验证` : "当前显示升级前的锁文件"}</span>
      </div>
      <h2>同一份结果，三种读法。</h2>
      <p>切换下面的读者，看看刚才的版本变化怎样写进交付材料。这里展示的是简化示例，组件名和版本均为虚构，页面不会扫描你的设备。</p>
      <div className="lab-tabs">{reports.map(([t],i)=><button key={t} aria-pressed={format===i} onClick={()=>change(i)}>{t}</button>)}</div>
      <div className="lab-paper" key={format + String(updated) + selected}>
        <small>{reports[format][1]}</small><pre>{reports[format][2]}</pre>
      </div>
    </section>
  );
}

const examples = [
  ["一次函数", "能独立描点并画出直线", "把负斜率看成了正数", "画出两条斜率相反的直线", "比较两条线从左到右的变化，先口述，再画图"],
  ["三角形全等", "能从图中找出两组相等的边", "没有确认已知角是不是夹角", "在图中用同色标出两条边和它们的夹角", "先找夹角，再说出能够使用的判定条件"],
  ["分式运算", "能正确找到最简公分母", "通分时漏乘了分子中的常数项", "用括号标出分子整体，再完成两道通分题", "让小旸讲清楚括号外的因式要乘到哪几项"],
];

function LessonLab(){
  const deskRef = useRef<HTMLDivElement>(null);
  const { playing, setPlaying, running } = useVisiblePlayback(deskRef);
  const [lessonState, setLessonState] = useState({ topic: 0, role: 0, done: false, draft: null as string | null });
  const { topic, role, done, draft } = lessonState;

  // 老师布置练习 → 学生查看任务 → 学生完成练习 → 家长收到反馈。
  // 在同一次状态更新中切换课例和完成标记，避免上一节课的内容残留。
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setLessonState(current => {
        if (current.role === 0) return {...current, role: 1, done: false};
        if (current.role === 1 && !current.done) return {...current, done: true};
        if (current.role === 1) return {...current, role: 2};
        return {topic: (current.topic + 1) % examples.length, role: 0, done: false, draft: null};
      });
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [running, lessonState]);

  const manually = (patch: Partial<typeof lessonState>) => {
    setPlaying(false);
    setLessonState(current => ({...current, ...patch}));
  };
  const [lesson,skill,error,task,review]=examples[topic];
  const practice=draft?.trim() || task;
  const messages=[
    ["老师的备课本", "今天的观察", `小旸${skill}。独立练习时，${error}。下节课请她${review}。`, done?"已交作业，先听她讲思路。":"作业待完成，记得留出核对时间。"],
    ["小旸的任务单","今天的练习",practice,done?"已完成。下次上课时，试着讲讲你是怎么检查的。":"做完后勾选下方的完成状态，留一道题讲给老师听。"],
    ["家长收到的小结","本次学习反馈",`您好！今天学习了${lesson}，小旸已经${skill}。有一道题${error}，我们会在下节课继续练习。`,`${done?"已完成":"本次练习"}：${practice}。`],
  ];
  return <section className="lab-demo section-fade" data-lesson-playing={running}>
    <h2>一份课堂记录，三个人怎么用？</h2>
    <p>以八年级学生小旸的数学课为例。选一节课，改一改老师留下的练习，再换到学生和家长的视角，看看哪些信息跟着改变。</p>
    <div className="lesson-controls">
      <div className="lab-tabs">{examples.map(([t],i)=><button key={t} aria-pressed={topic===i} onClick={()=>manually({topic:i,role:0,done:false,draft:null})}>{t}</button>)}</div>
      <button type="button" className="lesson-playback" onClick={()=>setPlaying(p=>!p)}>{playing ? "暂停演示" : "播放演示"}</button>
    </div>
    <div className="lesson-desk" ref={deskRef} onFocusCapture={()=>setPlaying(false)}>
      <div>
        <small>课堂记录　/　八年级数学</small>
        <h3>{lesson}</h3>
        <p>已掌握　{skill}</p><p>待巩固　{error}</p>
        <label>课后练习 · 可编辑
          <textarea rows={3} maxLength={80} value={draft ?? task} onChange={e=>manually({draft:e.target.value,done:false})} onBlur={()=>{if(draft !== null && !draft.trim())manually({draft:null})}} />
        </label>
        <label className="lesson-check"><input type="checkbox" checked={done} onChange={e=>manually({done:e.target.checked})}/> 学生已完成练习</label>
      </div>
      <div className="lesson-view">
        <div className="lab-tabs">{["老师","学生","家长"].map((t,i)=><button key={t} aria-pressed={role===i} onClick={()=>manually({role:i})}>{t}</button>)}</div>
        <div className="lesson-note" key={topic+"-"+role} aria-live={running ? "off" : "polite"}>
          <small>{messages[role][0]}</small><h3>{messages[role][1]}</h3>
          <p>{messages[role][2]}</p><p>{messages[role][3]}</p>
          <div className="lesson-stamp" key={String(done)}>{done?"已完成":"待跟进"}</div>
        </div>
      </div>
    </div>
    <p className="lab-note">虚构课例，仅在当前页面演示。请勿输入真实学生信息。内容不会上传、保存或发送给家长。</p>
  </section>
}

export default function Workshop({education}:{education:boolean}){
  return education ? <LessonLab/> : <ReleaseLab/>;
}
