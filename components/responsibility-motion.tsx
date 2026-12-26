"use client";

import { useEffect } from "react";

/** Desktop chapters stack in ordinary scroll flow; touch/compact layouts stay unpinned. */
export default function ResponsibilityMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main.responsibility-page");
    if (!root || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stackMedia = window.matchMedia("(min-width: 901px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)");
    const chapters = Array.from(root.querySelectorAll<HTMLElement>(".responsibility-story"));
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-responsibility-reveal]"));
    let observer: IntersectionObserver | undefined;
    let sizeObserver: ResizeObserver | undefined;
    let frame = 0;

    function measureChapters() {
      // Tall chapters must finish scrolling into view before they can stick.
      // This keeps photographs and text reachable at every desktop height.
      const viewport = window.innerHeight;
      for (const el of chapters) {
        const top = Math.min(94, viewport - el.offsetHeight);
        el.style.setProperty("--responsibility-sticky-top", Math.round(top) + "px");
      }
    }

    function scheduleMeasure() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measureChapters);
    }

    function resetStack() {
      delete root!.dataset.responsibilityStack;
      chapters.forEach(el => el.style.removeProperty("--responsibility-sticky-top"));
      sizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      cancelAnimationFrame(frame);
    }

    function setupStack() {
      resetStack();
      if (!stackMedia.matches) return;
      root!.dataset.responsibilityStack = "active";
      measureChapters();
      if (typeof ResizeObserver !== "undefined") {
        sizeObserver = new ResizeObserver(scheduleMeasure);
        chapters.forEach(el => sizeObserver?.observe(el));
      }
      window.addEventListener("resize", scheduleMeasure, { passive: true });
    }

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

    setupStack();
    setup();
    stackMedia.addEventListener("change", setupStack);
    motion.addEventListener("change", setup);
    return () => {
      reset();
      resetStack();
      stackMedia.removeEventListener("change", setupStack);
      motion.removeEventListener("change", setup);
    };
  }, []);

  return null;
}
