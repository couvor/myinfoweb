"use client";

import { useEffect } from "react";

// 只为尚未进入视口的板块播放一次入场动画。
export default function SectionFade() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".section-fade"));
    if (!els.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    }, { rootMargin: "220px 0px" });
    for (const el of els) {
      if (el.getBoundingClientRect().top > window.innerHeight) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return null;
}
