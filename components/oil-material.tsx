"use client";

import { useEffect, useState } from "react";
import { brushes } from "./oil-paint";

// Wrap the brush marks across the tile edges so long panels have no seams.
function makeSurface() {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = 384;
  canvas.width = canvas.height = size;
  let seed = 513;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tips = brushes(["#ffedc5", "#102943", "#fffefa", "#527b89", "#e6a64c"], random);
  for (let i = 0; i < 560; i++) {
    const x = random()*size, y = random()*size;
    const length = 35 + random()*100, width = 3 + random()*20;
    const angle = -.4 + Math.sin(x*Math.PI*2/size)*.31 + random()*.34;
    const tip = tips[i%13 === 0 ? 4 : i%4];
    ctx.globalAlpha = .12 + random()*.36;
    for (const dx of [0, x < size/2 ? size : -size]) {
      for (const dy of [0, y < size/2 ? size : -size]) {
        if (x+dx < -80 || x+dx > size+80 || y+dy < -80 || y+dy > size+80) continue;
        ctx.setTransform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), x+dx, y+dy);
        ctx.drawImage(tip, -length/2, -width/2, length, width);
      }
    }
  }
  ctx.resetTransform();
  const relief = canvas.toDataURL();
  ctx.globalCompositeOperation = "destination-in";
  ctx.globalAlpha = .56;
  ctx.fillRect(0,0,size,size);
  const ink = canvas.toDataURL();
  ctx.globalAlpha = .11;
  ctx.fillRect(0,0,size,size);
  const wash = canvas.toDataURL();
  // Neutral, low-contrast impasto for typography; no colored speckles.
  ctx.clearRect(0,0,size,size);
  ctx.globalCompositeOperation = "source-over";
  const typeTips = brushes(["#777777", "#999999", "#bbbbbb", "#dddddd"], random);
  for (let i=0;i<190;i++) {
    const x = random()*size, y = random()*size;
    const length = 70+random()*100, width = 3+random()*8;
    ctx.globalAlpha = .09+random()*.13;
    ctx.setTransform(1, -.09, .09, 1, x, y);
    ctx.drawImage(typeTips[i%4],-length/2,-width/2,length,width);
  }
  ctx.resetTransform();
  return { relief, ink, wash, type: canvas.toDataURL(), edge: tips[2].toDataURL() };
}

export default function OilMaterial() {
  const [tile, setTile] = useState("");
  useEffect(() => {
    const surface = makeSurface();
    if (!surface) return;
    const root = document.documentElement;
    for (const [name, url] of Object.entries(surface)) {
      root.style.setProperty("--oil-"+name, 'url("'+url+'")');
    }
    setTile(surface.relief);
    return () => {
      for (const name of Object.keys(surface)) root.style.removeProperty("--oil-"+name);
    };
  }, []);
  return <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
    <defs>
      <pattern id="pigment" patternUnits="userSpaceOnUse" width="192" height="192">
        {tile && <image href={tile} width="192" height="192"/>}
      </pattern>
    </defs>
  </svg>;
}
