"use client";

import { useEffect, useRef } from "react";

type Motif = "orbit" | "tide" | "meadow" | "dusk" | "ink";
const pigments = {
  orbit: ["#163e84","#1558b7","#337cce","#559bd3","#8cbde2","#b1d9ec","#e5e9dc","#fff5db","#e7af4c"],
  tide: ["#184075","#185698","#297ec4","#458ac6","#70bad3","#90c5d9","#badcec","#fff8df","#e3b465"],
  meadow: ["#175565","#257077","#548f77","#84ad82","#b3cd91","#dde2aa","#fff2c3","#ffe4a3","#df9d4c"],
  dusk: ["#59476a","#96586c","#c57562","#e79965","#f7ae64","#ffce81","#fbe2ac","#fff3dc","#e7793e"],
  ink: ["#123974","#215db4","#2867c5","#327cd9","#377acd","#659fe0","#a9cde6","#fff8d6","#e4b655"],
};

// A small, seeded brush atlas. Each bristle has its own paint load, length
// and ridge height. Highlight and shadow are derived from adjacent ridges.
export function brushes(palette: string[], rand: () => number) {
  return palette.map(hex => {
    const brush = document.createElement("canvas");
    brush.width = 132;
    brush.height = 36;
    const ctx = brush.getContext("2d")!;
    const pixels = ctx.createImageData(132,36);
    const color = parseInt(hex.slice(1),16);
    const ridges = Array.from({length:36},()=>rand());
    for (let y=0;y<36;y++) {
      const edge = Math.abs((y-17.5)/18);
      const start = rand()*13 + edge**3*16;
      const end = 132-rand()*24-edge**3*12;
      const ridge = ridges[y]-(ridges[y-1]??0);
      for(let x=0;x<132;x++) {
        const i=(132*y+x)*4;
        const load = Math.min(1,(x-start)/6,(end-x)/22);
        if(load<=0) continue;
        const light = ridge*54 + (rand()-.5)*24 + Math.sin(y*1.2+x*.03)*9;
        for(let c=0;c<3;c++) pixels.data[i+c]=((color>>(16-c*8))&255)+light;
        pixels.data[i+3]=255*load*(.75+.25*ridges[y])*(edge>.83 ? rand() : 1);
      }
    }
    ctx.putImageData(pixels,0,0);
    return brush;
  });
}

function paint(canvas: HTMLCanvasElement, motif: Motif, animate: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const scale=Math.min(window.devicePixelRatio,2,1800/w,1400/h);
  canvas.width=Math.round(w*scale);
  canvas.height=Math.round(h*scale);
  let seed=731;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tips=brushes(pigments[motif],rand);
  const stroke=(x:number,y:number,angle:number,length:number,size:number,tone:number,alpha:number)=>{
    const a=Math.cos(angle)*scale, b=Math.sin(angle)*scale;
    ctx.setTransform(a,b,-b,a,x*scale,y*scale);
    ctx.globalAlpha=alpha;
    ctx.drawImage(tips[Math.max(0,Math.min(8,Math.round(tone)))],-length/2,-size/2,length,size);
  };
  const highlights: (()=>void)[] = [];
  if(motif==="orbit") {
    // Follow the angular field around the original logo, opening the ring
    // on the left so the moving headline always has an unpainted margin.
    const unit=Math.min(w,h);
    for(let layer=0;layer<3;layer++) {
      const size=[.066,.029,.011][layer]*unit;
      for(let i=0;i<[650,1450,1850][layer];i++) {
        const t=rand()*Math.PI*2, u=(rand()+rand()+rand()-1.5);
        const radius=.328+.046*Math.sin(t*2+.65)+.021*Math.cos(t*3+1.4)+u*.135;
        const x=w*.52+unit*radius*Math.cos(t),y=h*.49+unit*radius*Math.sin(t);
        const angle=t+Math.PI*.5-.27*Math.cos(2*t+.65)+.19*Math.sin(3*t+1.4)+(rand()-.5)*.55;
        const strength=Math.min(1,Math.max(0,(x/w-.035)*3.7)) * Math.max(.08,1-Math.abs(u)*.77);
        let tone=3.8-2.25*Math.sin(t+.5)+1.55*Math.cos(t*3+u*4)+(rand()-.5)*3;
        if(rand()<.04 && layer>0) tone=8;
        const length=size*(2.1+rand()*3.1), breadth=size*(.45+rand());
        if(layer===2 && i%4===0) {
          highlights.push(()=>stroke(x,y,angle,length,breadth,tone,strength));
        } else {
          stroke(x,y,angle,length,breadth,tone,strength*(layer===2?.85:.76));
        }
      }
    }
  } else {
    // Overlapping bands of long palette-knife marks and short broken colour.
    for(let layer=0;layer<3;layer++) {
      const size=h*[.22,.095,.038][layer];
      for(let i=0;i<[280,550,800][layer];i++) {
        const t=rand(), u=(rand()+rand()-1);
        const wave=motif==="ink" ? .02 : motif==="dusk" ? .08 : .13;
        const frequency=motif==="meadow" ? 9 : motif==="dusk" ? 5 : 7;
        const taper=Math.min(1, t*4, (1-t)*5);
        const phase=t*frequency+.5;
        const y=.5+wave*Math.sin(phase)+u*(.31+.08*Math.cos(t*11))*taper;
        const angle=Math.atan(wave*frequency*Math.cos(phase)*h/w)+(rand()-.5)*.18;
        const tone=motif==="ink" ? 2+rand()*2 : 3.7-u*4+Math.sin(t*9)*1.3+(rand()-.5)*3;
        const opacity=Math.min(1,t*10,(1-t)*12)*(1-u*u);
        const length=Math.min(size*(2+rand()*5),w*Math.min(t,1-t)*(1.2+rand()*.75));
        stroke(t*w,y*h,angle,length,size*(.45+rand())*(.28+.72*taper),tone,opacity);
      }
    }
  }

  // Add the finest highlights progressively without repainting the base layer.
  let frame=0, count=0;
  const start=performance.now();
  function glaze(now:number) {
    const fraction=animate ? Math.min(1,Math.max(0,(now-start)/2200)) : 1;
    while(count<Math.floor(fraction*highlights.length)) highlights[count++]();
    if(count<highlights.length) frame=requestAnimationFrame(glaze);
  }
  glaze(start);
  return ()=>cancelAnimationFrame(frame);
}

export default function OilPaint({motif}:{motif:Motif}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas) return;
    let cancel: (()=>void) | undefined;
    let timer=0;
    let width=0,height=0;
    const draw=()=>{
      if(width===canvas.clientWidth && height===canvas.clientHeight) return;
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      cancel?.();
      cancel=paint(canvas,motif,!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    };
    const resize=new ResizeObserver(()=>{
      window.clearTimeout(timer);
      timer=window.setTimeout(draw,120);
    });
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) return;
      draw();
      resize.observe(canvas);
      observer.disconnect();
    },{rootMargin:"260px"});
    observer.observe(canvas);
    return ()=>{cancel?.();observer.disconnect();resize.disconnect();window.clearTimeout(timer)};
  },[motif]);
  return <canvas ref={ref} className={"oil oil-"+motif} aria-hidden="true"/>;
}
