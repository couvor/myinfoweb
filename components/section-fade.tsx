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
    let frame = 0;
    const refresh = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      // Use actual viewport pixels (observer percentage margins are width-based).
      // A panel that has already been passed is revealed on backscroll too.
      for (const el of pendingFrames) {
        if (el.getBoundingClientRect().top > middle) continue;
        el.classList.add("frame-in");
        pendingFrames.delete(el);
      }
      for (const [section, trigger] of pendingSections) {
        if (trigger.getBoundingClientRect().top > middle) continue;
        section.classList.add("is-in");
        pendingSections.delete(section);
      }
      // Pause continuous artwork when offscreen, while preserving reveal state.
      for (const el of sections) {
        const rect = el.getBoundingClientRect();
        el.classList.toggle("art-paused", rect.bottom <= 0 || rect.top >= window.innerHeight);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(refresh);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    resize?.observe(document.body);
    refresh();
    return () => {
      resize?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
