"use client";

import { useEffect } from "react";

/** Opening cover, chapter reveals and the replayable Qinling trace. */
export default function ResponsibilityMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main.responsibility-page");
    if (!root || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stackMedia = window.matchMedia("(min-width: 901px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)");
    const firstScreen = root.querySelector<HTMLElement>(".responsibility-first-screen");
    if (!firstScreen) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-responsibility-reveal]:not([data-responsibility-reveal="ridge"])'));
    const ridge = root.querySelector<HTMLElement>('[data-responsibility-reveal="ridge"]');
    let observer: IntersectionObserver | undefined;
    let ridgeObserver: IntersectionObserver | undefined;
    let sizeObserver: ResizeObserver | undefined;
    let frame = 0;
    let scrollFrame = 0;
    const chapterNav = root.querySelector<HTMLElement>(".responsibility-chapter-nav");
    const chapterIndex = root.querySelector<HTMLElement>(".responsibility-index");
    const chapters = Array.from(chapterNav?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ?? [])
      .flatMap(link => {
        const target = root.querySelector<HTMLElement>(link.getAttribute("href")!);
        return target ? [{ link, target }] : [];
      });
    const plans = Array.from(root.querySelectorAll<HTMLElement>(".responsibility-plan-actions"))
      .map(list => ({ list, actions: Array.from(list.querySelectorAll<HTMLElement>(":scope > div")) }));

    // Reading progress is only decorative on action lists; the actual section
    // links remain fully usable by keyboard, with the current chapter indicated.
    function measureReading() {
      const readingY = window.innerHeight * .43;
      const main = root!.getBoundingClientRect();
      const index = chapterIndex?.getBoundingClientRect();
      const chapterRects = chapters.map(({ target }) => target.getBoundingClientRect());
      let current = 0;
      for (const [i, rect] of chapterRects.entries()) {
        if (rect.top <= readingY) current = i;
      }
      const readings = plans.map(({ list, actions }) => {
        const rect = list.getBoundingClientRect();
        const markers = actions.map(action => action.getBoundingClientRect().top + 24);
        let active = -1;
        for (const [i, y] of markers.entries()) if (y <= readingY) active = i;
        const start = markers[0] ?? rect.top;
        const end = Math.max(start + 1, markers[markers.length - 1] ?? rect.bottom);
        const progress = Math.max(0, Math.min(1, (readingY - start) / (end - start)));
        return { active, progress, track: end - start };
      });

      // Measure everything before updating styles, keeping scrolling responsive.
      if (chapterNav && chapters.length) {
        const visible = !!index && index.bottom < 110 && main.bottom > readingY;
        chapterNav.dataset.visible = visible ? "true" : "false";
        chapterNav.style.setProperty("--chapter-progress", String(current / Math.max(1, chapters.length - 1)));
        chapters.forEach(({ link }, i) => {
          if (i === current && link.getAttribute("aria-current") !== "location") link.setAttribute("aria-current", "location");
          else if (i !== current && link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
        });
      }
      plans.forEach(({ list, actions }, i) => {
        const { active, progress, track } = readings[i];
        list.style.setProperty("--action-progress", progress.toFixed(3));
        list.style.setProperty("--action-track", `${track}px`);
        actions.forEach((action, j) => {
          const state = j === active ? "active" : j < active ? "passed" : "upcoming";
          if (action.dataset.responsibilityAction !== state) action.dataset.responsibilityAction = state;
        });
      });
    }

    function scheduleReading() {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        measureReading();
      });
    }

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
      ridgeObserver?.disconnect();
      targets.forEach(el => delete el.dataset.responsibilityState);
      if (ridge) delete ridge.dataset.responsibilityState;
    }

    function setup() {
      reset();
      if (motion.matches) return;

      // Draw the ridgelines when they are actually visible, including direct
      // anchor navigation. Leaving the viewport re-arms the next entrance.
      if (ridge) {
        ridge.dataset.responsibilityState = "queued";
        ridgeObserver = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              ridge.dataset.responsibilityState = "queued";
            } else if (entry.intersectionRatio >= .25) {
              ridge.dataset.responsibilityState = "entered";
            }
          }
        }, { threshold: [0, .25] });
        ridgeObserver.observe(ridge);
      }

      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.dataset.responsibilityState = "entered";
          observer?.unobserve(el);
        }
      }, { rootMargin: "0px 0px -36px 0px", threshold: 0.12 });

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
    scheduleReading();
    window.addEventListener("scroll", scheduleReading, { passive: true });
    window.addEventListener("resize", scheduleReading, { passive: true });
    // Font metrics and responsive layout may settle after initial hydration.
    const readingSize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleReading) : undefined;
    readingSize?.observe(root);
    plans.forEach(({ list }) => readingSize?.observe(list));
    stackMedia.addEventListener("change", setupStack);
    motion.addEventListener("change", setup);
    return () => {
      reset();
      resetStack();
      readingSize?.disconnect();
      window.removeEventListener("scroll", scheduleReading);
      window.removeEventListener("resize", scheduleReading);
      cancelAnimationFrame(scrollFrame);
      if (chapterNav) {
        delete chapterNav.dataset.visible;
        chapterNav.style.removeProperty("--chapter-progress");
      }
      chapters.forEach(({ link }) => link.removeAttribute("aria-current"));
      plans.forEach(({ list, actions }) => {
        list.style.removeProperty("--action-progress");
        list.style.removeProperty("--action-track");
        actions.forEach(action => delete action.dataset.responsibilityAction);
      });
      stackMedia.removeEventListener("change", setupStack);
      motion.removeEventListener("change", setup);
    };
  }, []);

  return null;
}
