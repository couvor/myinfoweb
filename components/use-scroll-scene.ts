"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A sticky stage backed by real document scroll distance. No body scroll lock:
 * the scrollbar, anchor links, keyboard and touch still have a native route out.
 * Discrete wheel/touch steps keep the current artwork visible until it settles.
 */
export function useScrollScene(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [running, setRunning] = useState(false);
  const current = useRef(0);
  const lastStep = useRef(-Infinity);

  const geometry = useCallback(() => {
    if (!track.current || !pin.current) return null;
    const top = parseFloat(getComputedStyle(pin.current).top);
    if (!Number.isFinite(top)) return null;
    const start = window.scrollY + track.current.getBoundingClientRect().top - top;
    const travel = track.current.offsetHeight - pin.current.offsetHeight;
    if (travel <= 0) return null;
    return { start, end: start + travel, step: travel / count };
  }, [count]);

  const update = useCallback((next: number) => {
    next = Math.max(0, Math.min(count - 1, next));
    current.current = next;
    setIndex(next);
  }, [count]);

  const jump = useCallback((next: number) => {
    update(next);
    const g = geometry();
    if (g && window.scrollY >= g.start - 2 && window.scrollY <= g.end + 2) {
      window.scrollTo({ top: g.start + (next + .5) * g.step, behavior: "instant" });
      lastStep.current = performance.now();
    }
  }, [geometry, update]);

  const skip = useCallback(() => {
    const g = geometry();
    if (g) window.scrollTo({ top: g.end + 8, behavior: "instant" });
  }, [geometry]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) { setRunning(false); return; }
    let frame = 0;
    const refresh = () => {
      const g = geometry();
      if (!g) return;
      const y = window.scrollY;
      const active = y >= g.start - 2 && y <= g.end + 2;
      setRunning(active);
      // Preserve a manual choice outside the track.
      if (active) update(Math.floor((y - g.start) / g.step));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    };
    const nestedCanScroll = (target: EventTarget | null, dir: number) => {
      if (!(target instanceof Element)) return false;
      const scroller = target.closest<HTMLElement>(".scene-panel-scroll");
      if (!scroller || !pin.current?.contains(scroller)) return false;
      return dir > 0
        ? scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2
        : scroller.scrollTop > 2;
    };

    /** Return true only when this scene actually consumes the gesture. */
    const advance = (delta: number, target: EventTarget | null, event: Event) => {
      if (!delta || event.defaultPrevented || !event.cancelable) return false;
      const g = geometry();
      if (!g) return false;
      const y = window.scrollY;
      const dir = Math.sign(delta);
      const active = y >= g.start - 2 && y <= g.end + 2;
      // Capture an incoming large wheel delta before it skips the whole track.
      const entering = dir > 0 ? y < g.start && y + delta >= g.start
        : y > g.end && y + delta <= g.end;
      if (!active && !entering) return false;
      if (active && nestedCanScroll(target, dir)) return false;
      event.preventDefault();
      const now = performance.now();
      if (entering) {
        const first = dir > 0 ? 0 : count - 1;
        update(first);
        window.scrollTo({ top: g.start + (first + .5) * g.step, behavior: "instant" });
        lastStep.current = now;
        return true;
      }
      // While the opening terminal animation types its report, keep it in view.
      // The explicit step controls and Continue button remain available.
      if (now - lastStep.current < 700) return true;
      if (dir > 0 && current.current === 0 && pin.current?.querySelector('.terminal[data-typing="true"]')) return true;
      const at = Math.max(0, Math.min(count - 1, Math.floor((y - g.start) / g.step)));
      const next = at + dir;
      lastStep.current = now;
      if (next < 0 || next >= count) {
        window.scrollTo({ top: dir > 0 ? g.end + 8 : Math.max(0, g.start - 8), behavior: "instant" });
      } else {
        update(next);
        window.scrollTo({ top: g.start + (next + .5) * g.step, behavior: "instant" });
      }
      return true;
    };

    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      advance(e.deltaY * unit, e.target, e);
    };
    let touchStart: number | null = null;
    let touchConsumed = false;
    const startTouch = (e: TouchEvent) => {
      touchStart = e.touches.length === 1 ? e.touches[0].clientY : null;
      touchConsumed = false;
    };
    const moveTouch = (e: TouchEvent) => {
      if (touchStart === null || e.touches.length !== 1) return;
      if (touchConsumed) { if (e.cancelable) e.preventDefault(); return; }
      const delta = touchStart - e.touches[0].clientY;
      if (Math.abs(delta) < 20) return;
      if (advance(delta * 2, e.target, e)) touchConsumed = true;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && pin.current && geometry()) {
        const g = geometry()!;
        if (window.scrollY >= g.start && window.scrollY <= g.end) { e.preventDefault(); skip(); }
        return;
      }
      if (e.target instanceof Element && e.target.closest("input,textarea,select,button,a,[contenteditable]")) return;
      const dir = ["ArrowDown","PageDown"," "].includes(e.key) ? (e.shiftKey && e.key === " " ? -1 : 1)
        : ["ArrowUp","PageUp"].includes(e.key) ? -1 : 0;
      if (dir) advance(dir * (e.key.startsWith("Arrow") ? 80 : window.innerHeight), e.target, e);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", startTouch, { passive: true });
    window.addEventListener("touchmove", moveTouch, { passive: false });
    window.addEventListener("keydown", key);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", startTouch);
      window.removeEventListener("touchmove", moveTouch);
      window.removeEventListener("keydown", key);
    };
  }, [count, enabled, geometry, skip, update]);

  return { track, pin, index, enabled, running, select: jump, skip };
}
