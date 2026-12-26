// 可缩放的等轴测依赖关系图。每个平面、节点与连线都独立绘制，
// 以便通过 CSS 控制层间浮动、光泽与数据流动。
const nodes = [
  { x: 188, y: 123, line: "M188 148 V205 L286 262" },
  { x: 645, y: 203, line: "M645 228 L593 259 V292 L532 327" },
  { x: 93, y: 366, line: "M93 391 L210 324 L291 371" },
  { x: 248, y: 489, line: "M248 514 L390 432" },
  { x: 688, y: 416, line: "M688 441 L609 487 L508 428" },
];

function PaintedBlock({ x, y, w, h, depth, blue = false }: {
  x: number; y: number; w: number; h: number; depth: number; blue?: boolean;
}) {
  const r = Math.min(9, w * .12);
  const top = `M-${r} -${h-r*.56} Q0 -${h+r*.32} ${r} -${h-r*.56}
    L${w-r} -${r*.56} Q${w+r*.48} 0 ${w-r} ${r*.56}
    L${r} ${h-r*.56} Q0 ${h+r*.32} -${r} ${h-r*.56}
    L-${w-r} ${r*.56} Q-${w+r*.48} 0 -${w-r} -${r*.56} Z`;
  return <g transform={`translate(${x} ${y})`} strokeLinejoin="round" strokeWidth={w > 100 ? 1.5 : 1.1}>
    <path d={`M-${w} 0 0 ${h} V${h+depth} L-${w} ${depth} Z`}
      fill={blue ? "url(#mv-blue-left)" : "url(#mv-glass-left)"} stroke={blue ? "#77b3ff" : "#a8c5ec"} />
    <path d={`M0 ${h} ${w} 0 V${depth} L0 ${h+depth} Z`}
      fill={blue ? "url(#mv-blue-right)" : "url(#mv-glass-right)"} stroke={blue ? "#72afff" : "#a6c4ed"} />
    <path d={top} fill={blue ? "url(#mv-blue-top)" : "url(#mv-glass-top)"} stroke={blue ? "#87b9ff" : "#d3e4fa"} />
    <path d={`M-${w} 0 0 -${h} ${w} 0 V${depth} L0 ${h+depth} L-${w} ${depth} Z`}
      fill="url(#pigment)" stroke="none" opacity=".86"/>
    <path d={`M-${w-4} 3 L0 ${h-1} ${w-4} 3`} fill="none" stroke="#fff2c8" opacity=".78" />
    <path d={`M0 ${h+2} V${h+depth-3}`} fill="none" stroke="#fff2c8" strokeWidth="2.5" opacity=".72" />
  </g>;
}

export default function MonitusVisual() {
  return <div className="monitus-visual" role="img" aria-label="墨鉴依赖网络的示意图，三层油彩模块连接五个软件依赖节点">
    <svg viewBox="0 0 780 590" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mv-glass-top" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ffedbf" stopOpacity=".91"/><stop offset=".48" stopColor="#678fae" stopOpacity=".85"/><stop offset="1" stopColor="#d9ebff" stopOpacity=".9"/>
        </linearGradient>
        <linearGradient id="mv-glass-left" x1="0" y1="0" x2="1" y2=".3">
          <stop stopColor="#b4d2f8" stopOpacity=".85"/><stop offset=".48" stopColor="#fff1ca" stopOpacity=".95"/><stop offset=".91" stopColor="#9dbff2" stopOpacity=".87"/><stop offset="1" stopColor="#f5fbff"/>
        </linearGradient>
        <linearGradient id="mv-glass-right" x1="0" y1="0" x2="1" y2=".35">
          <stop stopColor="#f4faff"/><stop offset=".2" stopColor="#b5d4f8" stopOpacity=".92"/><stop offset=".64" stopColor="#8db5eb" stopOpacity=".82"/><stop offset="1" stopColor="#d8eaff" stopOpacity=".93"/>
        </linearGradient>
        <linearGradient id="mv-blue-top" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#4279b3"/><stop offset="1" stopColor="#163c76"/>
        </linearGradient>
        <linearGradient id="mv-blue-left" x1="0" y1="0" x2="1" y2=".2">
          <stop stopColor="#236fdd"/><stop offset=".7" stopColor="#194170"/><stop offset="1" stopColor="#6eb8ff"/>
        </linearGradient>
        <linearGradient id="mv-blue-right" x1="0" y1="0" x2="1" y2=".2">
          <stop stopColor="#258df2"/><stop offset=".7" stopColor="#103764"/><stop offset="1" stopColor="#3d8aef"/>
        </linearGradient>
        <radialGradient id="mv-grid-fade"><stop offset=".15" stopColor="white"/><stop offset=".8" stopColor="white" stopOpacity=".45"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
        <mask id="mv-grid-mask"><ellipse cx="393" cy="302" rx="390" ry="285" fill="url(#mv-grid-fade)"/></mask>
        <pattern id="mv-grid" width="48" height="28" patternUnits="userSpaceOnUse">
          <path d="M-48 28 48-28 M0 28 48 0 M48 28 96 0 M-48 0 48 56 M0 0 48 28 M48 0 96 28" stroke="#82a9de" strokeWidth=".7" opacity=".26"/>
        </pattern>
        <filter id="mv-soft-shadow" x="-70%" y="-80%" width="240%" height="260%"><feGaussianBlur stdDeviation="15"/></filter>
      </defs>
      <rect width="780" height="590" fill="url(#mv-grid)" mask="url(#mv-grid-mask)"/>
      <g fill="#428bea" opacity=".23" filter="url(#mv-soft-shadow)">
        <ellipse cx="415" cy="435" rx="153" ry="53"/>
        {nodes.map(n => <ellipse key={n.x} cx={n.x+17} cy={n.y+56} rx="50" ry="23"/>)}
      </g>
      <g stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {nodes.map((n,i) => <g key={n.x}>
          <path d={n.line} opacity=".7" />
          <path d={n.line} className="monitus-signal" style={{animationDelay: `${i * -.85}s`}} strokeWidth="2.8" stroke="#f4c372" strokeDasharray="15 340"/>
        </g>)}
      </g>
      <g className="monitus-stack">
        <PaintedBlock x={390} y={356} w={148} h={85} depth={42}/>
        <PaintedBlock x={390} y={296} w={148} h={85} depth={38} blue/>
        <PaintedBlock x={390} y={230} w={148} h={85} depth={42}/>
        <g stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" opacity=".93">
          <path d="M390 185 437 212 390 239 343 212Z M343 212V244L390 271 437 244V212 M390 239V271 M367 226 414 199 M377 231 424 205"/>
        </g>
      </g>
      {nodes.map((n,i)=><g key={n.x}>
        <PaintedBlock x={n.x} y={n.y} w={45} h={26} depth={44}/>
        <circle className="monitus-node" cx={n.x} cy={n.y+48} r="3.4" fill="var(--accent)" style={{animationDelay:`${i*-.65}s`}}/>
      </g>)}
    </svg>
  </div>;
}
