"use client";

import { useEffect } from "react";

// Only whole, non-sticky panels enter once. A transformed ancestor would
// interfere with the pinned demos, so never animate their chapter wrapper.
const panels = [
  "#about", ".monitus-cover", "#xueqiao > .product-intro", "#lesson-lab",
  '[aria-label="关键数字"]', ".engine-cards", ".journal-shelf", "#questions",
  "#contact", "footer",
].join(",");

export default function SectionFade() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = document.querySelectorAll<HTMLElement>(".section-fade");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        // Pause looping artwork offscreen, retaining its position and reveal state.
        entry.target.classList.toggle("art-paused", !entry.isIntersecting);
        if (entry.isIntersecting) entry.target.classList.add("is-in");
      }
    });
    const frames = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("frame-in");
        frames.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px 24px 0px" });

    // Keep already visible content intact during hydration or scroll restoration.
    const targets = Array.from(document.querySelectorAll<HTMLElement>(panels))
      .filter(el => !el.classList.contains("frame-in") && el.getBoundingClientRect().top >= window.innerHeight);
    for (const el of targets) {
      el.classList.add("reveal-once");
      frames.observe(el);
    }
    sections.forEach(section => observer.observe(section));
    return () => {
      observer.disconnect();
      frames.disconnect();
    };
  }, []);
  return null;
}
