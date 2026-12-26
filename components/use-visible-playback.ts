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

    // Wait for the actual demo to reach screen center, then continue while
    // it remains readable. Leaving the viewport rearms the center trigger.
    let reachedCenter = false;
    let frame = 0;
    const check = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      const onScreen = rect.bottom > 72 && rect.top < window.innerHeight - 32;
      if (!onScreen) reachedCenter = false;
      else if (rect.top <= middle && rect.bottom >= middle) reachedCenter = true;
      setVisible(onScreen && reachedCenter);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", motionChange);
      document.removeEventListener("visibilitychange", visibilityChange);
    };
  }, [root]);

  return { playing, setPlaying, running: playing && visible && foreground };
}
