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
    sections.forEach(section => {
      section.querySelectorAll<HTMLElement>(".partner, .row-item, [aria-label='关键数字'] > div > div")
        .forEach(el => el.style.setProperty("--order", String(Array.from(el.parentElement!.children).indexOf(el))));
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
