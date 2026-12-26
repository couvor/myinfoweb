"use client";

import { useEffect } from "react";

export default function SectionFade() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = document.querySelectorAll<HTMLElement>(".section-fade");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle("is-in", entry.isIntersecting);
        entry.target.classList.add("motion-ready");
      }
    }, { rootMargin: "48px 0px" });
    const frames = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle("frame-in", entry.isIntersecting);
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".experience-pair, .questions > div, .story-links, .product-chapter > :first-child, .product-intro, .demo-caption, .journal-shelf, #tech h2, #contact h2")
      .forEach(el => frames.observe(el));
    sections.forEach(section => {
      section.querySelectorAll<HTMLElement>(".partner, .row-item, .journal-entry, .role-list li, .language-strip > div, .story-links a, [aria-label='关键数字'] > div > div")
        .forEach(el => el.style.setProperty("--order", String(Array.from(el.parentElement!.children).indexOf(el))));
      observer.observe(section);
    });
    return () => {
      observer.disconnect();
      frames.disconnect();
    };
  }, []);
  return null;
}
