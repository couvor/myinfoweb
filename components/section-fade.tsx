"use client";

import { useEffect } from "react";

// Each element owns one reveal. Avoid fading a whole chapter and its text together.
const sequence = [
  ".section-fade .oil, footer .oil",
  ".about-copy, .monitus-copy, #xueqiao > .flex, .demo-caption, .lab-demo > h2, #tech h2, .questions > div:first-child, #contact h2",
  ".story-links a, .product-intro > p, .monitus-languages, .lab-demo > p, #tech h2 + p, .journal-shelf .home-note, .questions details, #contact .contact-details",
  ".role-list li, .product-demo .row-item, .lab-demo > .lesson-controls, .engine-card, .scan-journey, #contact .contact-sheet",
];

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
    const targets = sequence.flatMap((selector, phase) =>
      Array.from(document.querySelectorAll<HTMLElement>(selector), el => ({
        el, phase, below: el.getBoundingClientRect().top >= window.innerHeight,
      }))
    );
    for (const {el, phase, below} of targets) {
      if (!below || el.classList.contains("frame-in")) continue;
      const order = el.matches(".row-item, .engine-card, li, details, a, .home-note")
        ? Math.min(3, Array.from(el.parentElement!.children).indexOf(el)) : 0;
      el.style.setProperty("--entry-delay", (phase * 65 + order * 50) + "ms");
      el.classList.add("reveal-once");
      frames.observe(el);
    }
    document.querySelectorAll<HTMLElement>(".partner").forEach((el, i) =>
      el.style.setProperty("--order", String(i))
    );
    sections.forEach(section => observer.observe(section));
    return () => {
      observer.disconnect();
      frames.disconnect();
    };
  }, []);
  return null;
}
