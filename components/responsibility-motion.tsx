"use client";

import { useEffect } from "react";

/** Drawers enter once, in ordinary document flow. Nothing captures wheel/touch. */
export default function ResponsibilityMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main.responsibility-page");
    if (!root || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-responsibility-reveal]"));
    let observer: IntersectionObserver | undefined;

    function reset() {
      observer?.disconnect();
      targets.forEach(el => delete el.dataset.responsibilityState);
    }

    function setup() {
      reset();
      if (motion.matches) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.responsibilityState = "entered";
          observer?.unobserve(el);
        }
      }, { rootMargin: "0px 0px 30px 0px", threshold: 0.03 });

      for (const el of targets) {
        const rect = el.getBoundingClientRect();
        // Don't hide visible content during hydration or when returning via #anchor.
        if (rect.bottom <= 0 || (rect.top < window.innerHeight && window.scrollY > 80)) continue;
        if (rect.top < window.innerHeight) {
          el.dataset.responsibilityState = "entered";
        } else {
          el.dataset.responsibilityState = "queued";
          observer.observe(el);
        }
      }
    }

    setup();
    motion.addEventListener("change", setup);
    return () => {
      reset();
      motion.removeEventListener("change", setup);
    };
  }, []);

  return null;
}
