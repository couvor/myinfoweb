"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { brushes } from "./oil-paint";

function randomSource(seed: number) {
  return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
}

const inks = {
  navy: ["#203b60","#254367","#2a4a73","#203e65","#35557e","#243f65","#2b4b72","#44678e"],
  ivory: ["#dceaff","#d6e5f8","#c9dcef","#e0edff","#eaf3ff","#d0e3f7","#ddeaff","#f2f7ff"],
  blue: ["#3478db","#397edb","#4688e0","#2d70ce","#568fe3","#2c6fcf","#407fda","#76aff5"],
  sky: ["#91c5fb","#8abef5","#a4d0ff","#badeff","#a1ccf7","#80b8f4","#95c7fb","#c9e6ff"],
};

// Build a fresh oil surface within a glyph or logo silhouette. Brush lengths
// and angles stay stable across typing, erasure and repeated characters.
function glaze(ctx: CanvasRenderingContext2D, tips: HTMLCanvasElement[], seed: number, count: number, subtle = false) {
  const random = randomSource(seed);
  const {width, height} = ctx.canvas;
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for(let i=0; i<count; i++) {
    const x=random()*width, y=random()*height;
    const size=(.02+random()*.12)*width*(i<count*.55?1:.35);
    const angle=-.45+.55*Math.sin(x/width*5+y/height*4)+random()*.25;
    const a=Math.cos(angle), b=Math.sin(angle);
    ctx.setTransform(a,b,-b,a,x,y);
    ctx.globalAlpha=subtle ? .14+random()*.22 : .35+random()*.6;
    const tone=random()<.022 ? 7 : Math.floor(random()*7);
    ctx.drawImage(tips[tone],-size*2.5,-size/2,size*5,size);
  }
  ctx.restore();
}

function glyph(char:string, tips:HTMLCanvasElement[], color:string) {
  const tile=document.createElement("canvas");
  tile.width=tile.height=224;
  const ctx=tile.getContext("2d")!;
  const seed=char.charCodeAt(0);
  ctx.fillStyle=color;
  ctx.font='900 192px "Noto Serif SC", serif';
  ctx.textBaseline="middle";
  ctx.textAlign="center";
  ctx.translate(112,109);
  ctx.rotate((seed%9-4)*.004);
  ctx.transform(1,0,-.055,1,0,0);
  ctx.fillText(char,0,0);
  ctx.resetTransform();
  glaze(ctx,tips,seed,360,true);

  // Vary the edges and catch light on raised paint without closing counters.
  const pixels=ctx.getImageData(0,0,224,224);
  const src=pixels.data.slice();
  const random=randomSource(seed);
  for(let y=3;y<221;y++) {
    const bend=Math.sin(y*.19+seed)*.85+Math.sin(y*.063)*.8;
    for(let x=3;x<221;x++) {
      const i=(y*224+x)*4;
      const j=i+4*Math.round(bend+random()-.5);
      const relief=(src[j+896]-src[j-896])*.045+(src[j+899]-src[j-893])*.10;
      for(let k=0;k<3;k++) pixels.data[i+k]=src[j+k]+relief;
      pixels.data[i+3]=src[j+3];
    }
  }
  ctx.putImageData(pixels,0,0);
  return tile;
}

type Copy = {first:string; second:string; accents:[number,number][]; caret:number};
export function PaintedTitle({copy, alphabet}:{copy:Copy; alphabet:string}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const paint=useRef<((copy:Copy)=>void) | null>(null);
  const latest=useRef(copy);
  useEffect(()=>{
    const el=canvas.current;
    const ctx=el?.getContext("2d");
    if(!el || !ctx || !document.fonts) return;
    let live=true;
    const cache=new Map<string,HTMLCanvasElement>();
    const fonts=document.fonts.load('900 192px "Noto Serif SC"',alphabet);
    const draw=({first,second,accents,caret}:Copy)=>{
      const dark=document.documentElement.classList.contains("dark");
      const dpr=Math.min(2,window.devicePixelRatio||1);
      const w=Math.round(el.clientWidth*dpr), h=Math.round(el.clientHeight*dpr);
      if(!w || !h) return;
      if(el.width!==w || el.height!==h) {el.width=w;el.height=h;}
      ctx.clearRect(0,0,w,h);
      const em=h/2.36;
      const advance=em*.98;
      [first,second].forEach((line,row)=>{
        const top=row*h/2;
        Array.from(line).forEach((char,i)=>{
          const accent=row===1 && accents.some(([start,end])=>i>=start && i<end);
          const ink=accent?(dark?"sky":"blue"):(dark?"ivory":"navy");
          const key=ink+char;
          let tile=cache.get(key);
          if(!tile) {
            const palette=inks[ink];
            tile=glyph(char,atlas[ink],palette[0]);
            cache.set(key,tile);
          }
          const size=em*224/192;
          ctx.drawImage(tile, i*advance-.045*em,top+.015*em,size,size);
        });
        if(caret===row) {
          ctx.save();
          ctx.translate(line.length*advance+em*.06,top+.19*em);
          ctx.rotate(Math.PI/2);
          ctx.drawImage(atlas[dark?"sky":"blue"][2],0,0,em*.94,em*.09);
          ctx.restore();
        }
      });
      el.dataset.ready="true";
    };
    const atlas={
      navy:brushes(inks.navy,randomSource(39)), ivory:brushes(inks.ivory,randomSource(49)),
      blue:brushes(inks.blue,randomSource(59)), sky:brushes(inks.sky,randomSource(69)),
    };
    const redraw=()=>paint.current?.(latest.current);
    const resize=new ResizeObserver(redraw);
    const theme=new MutationObserver(redraw);
    fonts.then(faces=>{
      if(!live || !faces.length) return;
      paint.current=draw;
      redraw();
      resize.observe(el);
      theme.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
      window.addEventListener("resize",redraw);
    }).catch(()=>{ /* Retain the live HTML title if fonts are unavailable. */ });
    return ()=>{live=false;paint.current=null;resize.disconnect();theme.disconnect();window.removeEventListener("resize",redraw);};
  },[alphabet]);
  useLayoutEffect(()=>{latest.current=copy;paint.current?.(copy);},[copy]);
  return <canvas className="painted-title" ref={canvas} aria-hidden="true"/>;
}

// Coordinates follow the site's own five-node mark in public/logo-icon.svg.
const nodes=[[155,355,38],[305,280,34],[385,310,24],[285,410,32],[385,458,26]];
const branches=[
  "M155 355 C210 316 250 300 305 280 C338 286 358 296 385 310",
  "M155 355 C206 355 240 365 285 410 C325 426 350 440 385 458",
];
const star="M455 184 C460 208 467 215 491 220 C467 225 460 232 455 256 C450 232 443 225 419 220 C443 215 450 208 455 184Z";

export function PaintedLogo(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=canvas.current;
    const ctx=el?.getContext("2d");
    if(!el || !ctx) return;
    const layer=document.createElement("canvas");
    layer.width=920;layer.height=860;
    const base=layer.getContext("2d")!;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, visible=false, last=-100;
    const paths=branches.map(d=>new Path2D(d));
    const glint=new Path2D(star);
    const render=(time:number)=>{
      ctx.setTransform(2,0,0,2,-160,-240);
      ctx.clearRect(80,120,460,430);
      ctx.drawImage(layer,80,120,460,430);
      const phase=motion.matches ? 0 : time*.001;
      ctx.save();
      ctx.translate(455,220);
      const scale=1+.11*Math.sin(phase*2.3);
      ctx.scale(scale,scale);
      ctx.translate(-455,-220);
      ctx.fillStyle="#df9e32";
      ctx.fill(glint);
      ctx.lineWidth=2;
      ctx.strokeStyle="#fff2b8";
      ctx.stroke(glint);
      ctx.restore();
      if(!motion.matches) {
        ctx.lineCap="round";
        ctx.lineWidth=4;
        ctx.strokeStyle="#ffedaf";
        ctx.setLineDash([9,13,22,360]);
        paths.forEach((path,i)=>{
          ctx.lineDashOffset=65-time*.075+i*190;
          ctx.stroke(path);
        });
        ctx.setLineDash([]);
      }
    };
    const rebuild=()=>{
      const dark=document.documentElement.classList.contains("dark");
      base.setTransform(2,0,0,2,-160,-240);
      base.clearRect(80,120,460,430);
      base.lineCap="round";
      base.lineWidth=23;
      base.strokeStyle=base.fillStyle=dark?"#94ceff":"#104398";
      paths.forEach(path=>base.stroke(path));
      for(const [x,y,r] of nodes){
        base.beginPath();
        base.arc(x,y,r,0,Math.PI*2);
        base.fill();
      }
      glaze(base,brushes(dark?inks.sky:inks.blue,randomSource(771)),924,4300);
      // Dry bristle streaks on the sunlit rim of each node.
      const random=randomSource(431);
      for(const [x,y,r] of nodes){
        for(let i=0;i<48;i++){
          base.strokeStyle=i%4?"#fff7d885":"#699ced9c";
          base.lineWidth=.4+random()*1.35;
          base.beginPath();
          const angle=3.1+random()*1.4;
          base.arc(x,y,r*(.75+.28*random()),angle,angle+.1+random()*.65);
          base.stroke();
        }
      }
      render(performance.now());
    };
    const tick=(now:number)=>{
      if(now-last>40){render(now);last=now;}
      frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);
      if(visible && !motion.matches && !document.hidden) frame=requestAnimationFrame(tick);
      else render(0);
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    const theme=new MutationObserver(rebuild);
    theme.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
    rebuild();
    observer.observe(el);
    motion.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();theme.disconnect();motion.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);};
  },[]);
  return <canvas className="brand-orbit painted-logo" width={920} height={860} aria-hidden="true" ref={canvas}/>;
}
