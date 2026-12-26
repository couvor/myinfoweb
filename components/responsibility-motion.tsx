"use client";

import { useEffect } from "react";

/** Only the opening sheet sticks; subsequent chapters use ordinary scroll flow. */
export default function ResponsibilityMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main.responsibility-page");
    if (!root || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stackMedia = window.matchMedia("(min-width: 901px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)");
    const firstScreen = root.querySelector<HTMLElement>(".responsibility-first-screen");
    if (!firstScreen) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-responsibility-reveal]"));
    let observer: IntersectionObserver | undefined;
    let sizeObserver: ResizeObserver | undefined;
    let frame = 0;

    function measureOpening() {
      // A taller opening screen scrolls into view before it sticks, ensuring
      // that the entire hero photograph and caption remain reachable.
      const top = Math.min(94, window.innerHeight - firstScreen!.offsetHeight);
      firstScreen!.style.setProperty("--responsibility-sticky-top", Math.round(top) + "px");
    }

    function scheduleMeasure() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measureOpening);
    }

    function resetStack() {
      delete root!.dataset.responsibilityCover;
      firstScreen!.style.removeProperty("--responsibility-sticky-top");
      sizeObserver?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      cancelAnimationFrame(frame);
    }

    function setupStack() {
      resetStack();
      if (!stackMedia.matches) return;
      root!.dataset.responsibilityCover = "active";
      measureOpening();
      if (typeof ResizeObserver !== "undefined") {
        sizeObserver = new ResizeObserver(scheduleMeasure);
        sizeObserver.observe(firstScreen!);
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
      }, { rootMargin: "0px 0px 96px 0px", threshold: 0.03 });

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
