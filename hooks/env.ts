"use client";
// Browser facts the desktop reads. Every hook answers like the server until the page is hydrated,
// so the first client render matches the server HTML exactly; the real value comes right after.
import { useEffect, useState, useSyncExternalStore } from "react";

export const MOBILE = "(max-width: 700px)";
/** A phone, upright or on its side. */
export const SMALL = "(max-width: 700px), (max-height: 500px)";
export const DRAG = "(min-width: 1024px) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const noop = () => () => {};
/** false on the server and during hydration, true afterwards. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

function useMedia(query: string) {
  return useSyncExternalStore(
    (on) => {
      const mq = matchMedia(query);
      mq.addEventListener("change", on);
      return () => mq.removeEventListener("change", on);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}
/** A phone shows one window at a time. */
export const usePhone = () => useMedia(MOBILE);
export const useReducedMotion = () => useMedia(REDUCED);

/** Read at event time (handlers and timers), never during render. */
export const prefersReduced = () => typeof window !== "undefined" && matchMedia(REDUCED).matches;
export const matches = (query: string) => typeof window !== "undefined" && matchMedia(query).matches;

/**
 * How far down an element is inside the body of its window, whatever the scroll. By layout and not by what is on screen:
 * while a window powers on it is squashed by a transform, and every rectangle in it is wrong.
 */
export function topInside(el: HTMLElement, body: HTMLElement) {
  const win = body.closest(".win");
  const from = (x: HTMLElement) => {
    let y = 0;
    for (let n: HTMLElement | null = x; n && n !== win; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
    return y;
  };
  return from(el) - from(body);
}

/** The viewport, measured after mount (the server renders the 1440x900 desk). */
export function useViewport() {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const on = () => setSize({ w: innerWidth, h: innerHeight });
    on();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  return size;
}
