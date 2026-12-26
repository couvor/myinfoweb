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
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".section-fade"));
    const targets = Array.from(document.querySelectorAll<HTMLElement>(panels))
      .filter(el => !el.classList.contains("frame-in") && el.getBoundingClientRect().top >= window.innerHeight);
    for (const el of targets) el.classList.add("reveal-once");
    const pendingFrames = new Set(targets);
    // Monitus and the engine cards are below their chapter headings on small
    // screens; use the artwork itself as the trigger, not the wrapper's start.
    const pendingSections = new Map(sections.map(el => [
      el,
      el.querySelector<HTMLElement>(el.id === "monitus" ? ".monitus-art"
        : el.id === "tech" ? ".engine-cards"
        : el.classList.contains("inline-lab") ? ".visual-field"
        : el.classList.contains("lab-demo") ? ".release-canvas"
        : ":scope > .product-intro") ?? el,
    ]));
    // Stop polling entire chapters on every frame once their reveals finish.
    const visibility = typeof IntersectionObserver === "undefined" ? null :
      new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle("art-paused", !entry.isIntersecting);
      });
    sections.forEach(el => visibility?.observe(el));
    let frame = 0;
    const refresh = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      // Read layout before writing classes. Keep the original midpoint trigger.
      const ready = Array.from(pendingFrames).filter(el => el.getBoundingClientRect().top <= middle);
      const entered = Array.from(pendingSections).filter(([, trigger]) => trigger.getBoundingClientRect().top <= middle);
      for (const el of ready) {
        el.classList.add("frame-in");
        pendingFrames.delete(el);
      }
      for (const [section] of entered) {
        section.classList.add("is-in");
        pendingSections.delete(section);
      }
    };
    const schedule = () => {
      if (!frame && (pendingFrames.size || pendingSections.size)) frame = requestAnimationFrame(refresh);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    resize?.observe(document.body);
    refresh();
    return () => {
      visibility?.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
