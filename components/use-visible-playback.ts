"use client";

import { useEffect, useState, type RefObject } from "react";

/** 只在演示进入可读区域且页面处于前台时推进。
 * 不按整张卡片的面积比例判断，以免长卡片在窄屏上永远无法触发。
 */
export function useVisiblePlayback<T extends HTMLElement>(root: RefObject<T | null>) {
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!motion.matches);
    const motionChange = () => {
      if (motion.matches) setPlaying(false);
    };
    const visibilityChange = () => setForeground(!document.hidden);
    visibilityChange();
    motion.addEventListener("change", motionChange);
    document.addEventListener("visibilitychange", visibilityChange);

    let observer: IntersectionObserver | undefined;
    const check = () => {
      const rect = el.getBoundingClientRect();
      setVisible(rect.bottom > 72 && rect.top < window.innerHeight - 32);
    };
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting),
        { rootMargin: "-72px 0px -32px 0px", threshold: 0 });
      observer.observe(el);
    } else {
      check();
      window.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check);
    }
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      motion.removeEventListener("change", motionChange);
      document.removeEventListener("visibilitychange", visibilityChange);
    };
  }, [root]);

  return { playing, setPlaying, running: playing && visible && foreground };
}
