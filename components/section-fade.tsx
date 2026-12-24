"use client";

import { useEffect } from "react";

// 板块间渐入渐出：给每个 .section-fade 板块挂 IntersectionObserver，
// 进入视口时加 .is-in（淡入上浮），离开视口时移除（淡出），与「明旸伙伴」同款体感。
// 无 Observer / 减弱动态时直接全部显示。
export default function SectionFade() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".section-fade"));
    if (!els.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      document.documentElement.classList.add("section-fade-ready");
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    document.documentElement.classList.add("section-fade-ready");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-in", entry.isIntersecting);
        });
      },
      { rootMargin: "-15% 0px -15% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
