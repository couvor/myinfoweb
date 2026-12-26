"use client";

import { useState } from "react";

const tabs = ["档案", "课堂", "点评", "作业", "反馈", "看板"];
const titles = ["学员档案", "课堂记录", "学习点评", "作业跟进", "家长反馈", "学习看板"];
const tasks = ["画出三条直线并标注截距", "订正课堂练习第 4 题", "完成课本 P86 第 3、5 题"];
const scores = [60, 70, 60, 80, 90, 90];
const comments = [
  "今天能独立画出一次函数图像，10 道题答对 9 道。第 4 题把负斜率看成了正数，提醒后已能自己纠正。",
  "今天 10 道题答对了 9 道，画图步骤很清楚！下次先圈出斜率的正负号，再判断直线的方向，试试看。",
];

export default function StudyPhone({ active, select }: { active: number; select: (n: number) => void }) {
  const [done, setDone] = useState([true, true, false]);
  const [tone, setTone] = useState(0);
  const [lesson, setLesson] = useState(5);
  const count = done.filter(Boolean).length;
  const pages = [
    <>
      <div className="study-profile">
        <span>林</span><div><b>林小满</b><small>八年级 · 数学 · 一对一</small></div>
      </div>
      <div className="study-metrics">
        <div><b>12</b>已上课次</div><div><b>18 h</b>累计课时</div><div><b>90%</b>本次正确率</div>
      </div>
      <article><b>本月目标</b><p>读懂一次函数图像，能用斜率判断增减性。</p>
        <div className="study-track"><i style={{width:"75%"}} /></div><small>课程计划 · 已完成 12 / 16 次</small>
      </article>
      <article><b>下次课</b><small>12 月 26 日　14:00 – 15:30</small><p>一次函数与方程组</p></article>
    </>,
    <>
      <small>第 12 课　·　12 月 19 日　14:00 – 15:30</small>
      <article><b>一次函数的图像与性质</b><p>林小满　·　数学　·　✓ 已出勤</p></article>
      <article className="study-log">
        <div><time>14:00</time>复习坐标系与描点法</div>
        <div><time>14:20</time>对比 y = 2x + 1 与 y = −2x + 1</div>
        <div><time>15:00</time>独立练习 · 答对 9 / 10 题</div>
        <div><time>15:20</time>订正负斜率判断，布置作业</div>
      </article>
      <small>课堂表现　主动提问 · 能独立画图</small>
    </>,
    <>
      <small>林小满　·　第 12 课　·　数学</small>
      <article><b>选择点评语气</b>
        <div className="study-tones">{["客观简洁","鼓励引导"].map((name,i) =>
          <button key={name} type="button" aria-pressed={tone === i} onClick={() => setTone(i)}>{name}</button>)}</div>
      </article>
      <article><b>课后点评</b><p key={tone} className="study-reveal">{comments[tone]}</p></article>
      <small>切换语气后，可在「反馈」预览家长端效果。</small>
    </>,
    <>
      <small>12 月 19 日布置　·　12 月 25 日前完成</small>
      <article><b>完成进度　{count} / 3</b>
        <div className="study-track"><i style={{width: count / 3 * 100 + "%"}} /></div>
        {tasks.map((task,i) => <label key={task}>
          <input type="checkbox" checked={done[i]} onChange={() => setDone(prev => prev.map((v,j) => i === j ? !v : v))} />
          {task}
        </label>)}
      </article>
      <article><b>{count === 3 ? "全部完成" : "待跟进"}</b>
        <p>{count === 3 ? "下节课检查解题步骤。" : "还有 " + (3-count) + " 项作业，勾选后同步更新家长反馈。"}</p>
      </article>
    </>,
    <>
      <small>家长端预览　·　12 月 19 日 15:40</small>
      <article><b>林小满家长，您好！</b>
        <p>{comments[tone]}</p>
        <p>本次作业已完成 {count} / 3 项。{count === 3 ? "下节课会一起检查。" : "请提醒孩子在 25 日前完成剩余练习。"}</p>
      </article>
      <article><b>下周安排</b><p>12 月 26 日 14:00，学习一次函数与方程组，请带好直尺和错题本。</p></article>
      <small>演示预览 · 不发送消息</small>
    </>,
    <>
      <small>林小满　·　近 6 次数学课</small>
      <article><b>课堂练习正确率</b>
        <p>第 {lesson + 7} 课　{scores[lesson]}%</p>
        <div className="study-bars">{scores.map((score,i) =>
          <button key={i} type="button" aria-label={`第${i+7}课，正确率${score}%`} aria-pressed={lesson === i} onClick={() => setLesson(i)}>
            <i style={{height:score * .8 + "%"}} />{i+7}
          </button>)}</div>
      </article>
      <article><b>本次作业　{count} / 3</b><p>下次复习重点 · 负斜率与函数增减性</p></article>
    </>,
  ];
  return (
    <div className="phone-stage bg-grid" role="group" aria-label="学桥交互演示">
      <div className="study-phone">
        <div className="study-top" aria-hidden="true"><b>9:41</b><i/>▴ ▴ ▴　▰</div>
        <div className="study-bar">学桥<span aria-hidden="true">•••　│　◎</span></div>
        <div className="study-screen" key={active}>
          <strong>{titles[active]}</strong>
          {pages[active]}
        </div>
        <div className="study-tabs">{tabs.map((tab,i) =>
          <button type="button" key={tab} aria-label={titles[i]} aria-pressed={active === i} onClick={() => select(i)}>{tab}</button>)}</div>
      </div>
      <small>交互示意 · 虚构数据 · 点击底部标签体验</small>
    </div>
  );
}
