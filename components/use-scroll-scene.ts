"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Desktop pointers only: even a wide phone in landscape or a touch tablet
// must retain native scrolling. Keep the query in sync with the pin CSS.
const PINNED_SCENE_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Desktop: a sticky stage backed by real document scroll distance. The last
 * step must complete before natural scrolling resumes.
 * Touch/small screens and reduced motion: normal document flow and manual
 * step buttons only, with no wheel/touch/key interception.
 */
export function useScrollScene(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [running, setRunning] = useState(false);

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
    setIndex(next);
  }, [count]);

  const jump = useCallback((next: number) => {
    update(next);
    const g = geometry();
    if (enabled && g) {
      window.scrollTo({ top: g.start + (next + .5) * g.step, behavior: "instant" });
    }
  }, [enabled, geometry, update]);

  const skip = useCallback(() => {
    const g = geometry();
    if (g) window.scrollTo({ top: g.end + 8, behavior: "instant" });
  }, [geometry]);

  useEffect(() => {
    const media = window.matchMedia(PINNED_SCENE_QUERY);
    const sync = () => setEnabled(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) { setRunning(false); return; }
    const desktop = window.matchMedia(PINNED_SCENE_QUERY);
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

    /** The sticky track consumes real pixel distance, not one step per wheel event. */
    const advance = (delta: number, target: EventTarget | null, event: Event, discrete = false) => {
      if (!desktop.matches || !delta || event.defaultPrevented || !event.cancelable) return false;
      const g = geometry();
      if (!g) return false;
      const y = window.scrollY;
      const dir = Math.sign(delta);
      const active = y >= g.start - 1 && y <= g.end + 1;
      const entering = dir > 0 ? y < g.start && y + delta >= g.start
        : y > g.end && y + delta <= g.end;
      if (!active && !entering) return false;
      if (active && nestedCanScroll(target, dir)) return false;
      event.preventDefault();

      // Always show the first/last scene when entering, even with a large flick.
      if (entering) {
        const first = dir > 0 ? 0 : count - 1;
        update(first);
        window.scrollTo({ top: dir > 0 ? Math.ceil(g.start) : Math.floor(g.end - 1), behavior: "instant" });
        return true;
      }

      // Keys remain deliberate step controls; wheel and touch use real travel.
      if (discrete) {
        const at = Math.max(0, Math.min(count - 1, Math.floor((y - g.start) / g.step)));
        const next = at + dir;
        if (next < 0 || next >= count) {
          window.scrollTo({ top: dir > 0 ? g.end + 8 : Math.max(0, g.start - 8), behavior: "instant" });
        } else {
          update(next);
          window.scrollTo({ top: g.start + (next + .5) * g.step, behavior: "instant" });
        }
        return true;
      }

      // A single unusually large event cannot jump over an intermediate scene.
      const travel = dir * Math.min(Math.abs(delta), g.step);
      const next = y + travel;
      if (next > g.end) {
        window.scrollTo({ top: Math.max(g.end + 8, next), behavior: "instant" });
      } else if (next < g.start) {
        window.scrollTo({ top: Math.max(0, Math.min(g.start - 8, next)), behavior: "instant" });
      } else {
        window.scrollTo({ top: next, behavior: "instant" });
        update(Math.floor((window.scrollY - g.start) / g.step));
      }
      return true;
    };

    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      advance(e.deltaY * unit, e.target, e);
    };
    let previousTouch: number | null = null;
    const startTouch = (e: TouchEvent) => {
      previousTouch = e.touches.length === 1 ? e.touches[0].clientY : null;
    };
    const moveTouch = (e: TouchEvent) => {
      if (previousTouch === null || e.touches.length !== 1) return;
      // Incremental movement, so a long swipe contributes its entire distance,
      // rather than one fixed step after the first 20px.
      const current = e.touches[0].clientY;
      const delta = previousTouch - current;
      previousTouch = current;
      advance(delta, e.target, e);
    };
    const key = (e: KeyboardEvent) => {
      if (!desktop.matches) return;
      if (e.key === "Escape" && pin.current && geometry()) {
        const g = geometry()!;
        if (window.scrollY >= g.start && window.scrollY <= g.end) { e.preventDefault(); skip(); }
        return;
      }
      if (e.target instanceof Element && e.target.closest("input,textarea,select,button,a,[contenteditable]")) return;
      const dir = ["ArrowDown","PageDown"," "].includes(e.key) ? (e.shiftKey && e.key === " " ? -1 : 1)
        : ["ArrowUp","PageUp"].includes(e.key) ? -1 : 0;
      if (dir) advance(dir * (e.key.startsWith("Arrow") ? 80 : window.innerHeight), e.target, e, true);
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
