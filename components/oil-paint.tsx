"use client";

import { useEffect, useRef } from "react";

type Motif = "orbit" | "tide" | "meadow" | "dusk" | "ink";
const pigments = {
  orbit: ["#387fc9","#458ed7","#337cce","#559bd3","#8cbde2","#b1d9ec","#e5e9dc","#fff5db","#e7af4c"],
  tide: ["#5196d3","#5ca7de","#79b7e5","#83c1e7","#a0d5ed","#b5def1","#badcec","#fff8df","#e3b465"],
  meadow: ["#408b92","#599e92","#548f77","#84ad82","#b3cd91","#dde2aa","#fff2c3","#ffe4a3","#df9d4c"],
  dusk: ["#ba8490","#d89b84","#c57562","#e79965","#f7ae64","#ffce81","#fbe2ac","#fff3dc","#e7793e"],
  ink: ["#417dbe","#215db4","#2867c5","#327cd9","#377acd","#659fe0","#a9cde6","#fff8d6","#e4b655"],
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

function paint(canvas: HTMLCanvasElement, motif: Motif) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const scale=Math.min(window.devicePixelRatio,2,1800/w,1400/h);
  canvas.width=Math.round(w*scale);
  canvas.height=Math.round(h*scale);
  let seed=731;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tips=brushes(pigments[motif],rand);
  let drift:DOMMatrix | undefined;
  const stroke=(x:number,y:number,angle:number,length:number,size:number,tone:number,alpha:number)=>{
    const a=Math.cos(angle)*scale, b=Math.sin(angle)*scale;
    if(drift) {
      ctx.setTransform(drift);
      ctx.transform(a,b,-b,a,x*scale,y*scale);
    } else ctx.setTransform(a,b,-b,a,x*scale,y*scale);
    ctx.globalAlpha=alpha;
    ctx.drawImage(tips[Math.max(0,Math.min(8,Math.round(tone)))],-length/2,-size/2,length,size);
  };
  const highlights: (()=>void)[] = [];
  const ridges: {t:number; light:(offset:number, opacity:number)=>void}[] = [];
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
        const breadth=size*(.45+rand())*(.28+.72*taper);
        stroke(t*w,y*h,angle,length,breadth,tone,opacity);
        // Keep highlights on the original brush tracks, including the edge taper.
        if(layer===2 && i%3===0) {
          ridges.push({t, light:(offset, strength)=>{
            const dx=offset*length;
            stroke(t*w+dx,y*h+dx*Math.tan(angle),angle,length*.82,
              Math.max(.65,breadth*.48),i%12===0 ? 8 : 7,opacity*strength);
          }});
        }
      }
    }
  }

  // Reuse the painted ground. Only the thin ridges move relative to it.
  ctx.resetTransform();
  ctx.globalAlpha=1;
  let count=0;
  if(motif==="orbit") {
    return (seconds:number)=>{
      const end=Math.floor(Math.min(1,seconds/2.2)*highlights.length);
      while(count<end) highlights[count++]();
      return count<highlights.length;
    };
  }

  const ground=document.createElement("canvas");
  ground.width=canvas.width;
  ground.height=canvas.height;
  ground.getContext("2d")!.drawImage(canvas,0,0);
  const period=motif==="meadow" ? 13 : motif==="ink" ? 8 : 16;
  return (seconds:number)=>{
    const phase=seconds*Math.PI*2/period;
    const shimmer=(seconds/8.5)%1*1.6-.3;
    ctx.resetTransform();
    ctx.globalAlpha=1;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.translate(canvas.width*(.5+.021*Math.sin(phase)),canvas.height*(.5+.032*Math.sin(phase*2)));
    ctx.rotate(.023*Math.sin(phase));
    ctx.translate(-canvas.width/2,-canvas.height/2);
    ctx.drawImage(ground,0,0);
    ctx.save();
    // Clip the travelling glints to painted pixels, keeping the edges feathered.
    ctx.globalCompositeOperation="source-atop";
    drift=ctx.getTransform();
    for(const {t,light} of ridges) {
      const distance=(t-shimmer)/.14;
      if(Math.abs(distance)>2.5) continue;
      light(-distance*.13,.8*Math.exp(-distance*distance));
    }
    ctx.restore();
    return true;
  };
}

export default function OilPaint({motif}:{motif:Motif}) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas) return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let render:ReturnType<typeof paint>;
    let frame=0, timer=0, previous=0, elapsed=0;
    let width=0, height=0, visible=false;
    // The hero is the initial view; all other brush animations wait until
    // their actual canvas reaches the middle of the viewport.
    let centered=!!canvas.closest("#top"), centerFrame=0;
    function tick(now:number) {
      const delta=now-previous;
      if(delta>=1000/24-1 || !previous) {
        if(previous) elapsed+=Math.min(delta,100);
        previous=now;
        if(!render?.(elapsed/1000)) return;
      }
      frame=requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous=0;
      if(!render) return;
      if(motion.matches) render(motif==="orbit" ? 2.2 : 0);
      else if(visible && centered && !document.hidden) frame=requestAnimationFrame(tick);
    }
    const checkCenter=()=>{
      centerFrame=0;
      if(centered) return;
      const rect=canvas.getBoundingClientRect();
      const middle=window.innerHeight/2;
      if(rect.top<=middle && rect.bottom>=middle) {
        centered=true;
        window.removeEventListener("scroll",scheduleCenter);
        window.removeEventListener("resize",scheduleCenter);
        sync();
      }
    };
    const scheduleCenter=()=>{
      if(!centered && !centerFrame) centerFrame=requestAnimationFrame(checkCenter);
    };
    const draw=()=>{
      if(width===canvas.clientWidth && height===canvas.clientHeight) return;
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      render=paint(canvas,motif);
      sync();
    };
    const resize=new ResizeObserver(()=>{
      window.clearTimeout(timer);
      timer=window.setTimeout(draw,120);
    });
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible) {
        draw();
        resize.observe(canvas);
      } else {
        resize.disconnect();
        window.clearTimeout(timer);
      }
      checkCenter();
      sync();
    },{rootMargin:"48px"});
    observer.observe(canvas);
    if(!centered) {
      window.addEventListener("scroll",scheduleCenter,{passive:true});
      window.addEventListener("resize",scheduleCenter);
      scheduleCenter();
    }
    motion.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      cancelAnimationFrame(frame);
      cancelAnimationFrame(centerFrame);
      window.removeEventListener("scroll",scheduleCenter);
      window.removeEventListener("resize",scheduleCenter);
      observer.disconnect();
      resize.disconnect();
      window.clearTimeout(timer);
      motion.removeEventListener("change",sync);
      document.removeEventListener("visibilitychange",sync);
    };
  },[motif]);
  return <canvas ref={ref} className={"oil oil-"+motif} aria-hidden="true"/>;
}
