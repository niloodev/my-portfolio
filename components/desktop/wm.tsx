"use client";
// Window manager (one per screen) and the desk fit, ported from design/prototype/app.js.
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Ui } from "@/lib/content/types";
import { MOBILE } from "@/hooks/env";

type WinInfo = { title: string; order: number; lead: boolean };
export type WmState = {
  front: string | null;
  shade: Record<string, boolean>;
  max: string | null;
  closed: string[];
  pos: Record<string, { x: number; y: number }>;
  wins: Record<string, WinInfo>;
};
const EMPTY: WmState = { front: null, shade: {}, max: null, closed: [], pos: {}, wins: {} };

export type WmApi = {
  register: (id: string, title: string, order: number, lead: boolean) => void;
  unregister: (id: string) => void;
  front: (id: string) => void;
  shade: (id: string) => void;
  max: (id: string) => void;
  close: (id: string) => void;
  reopen: (id: string) => void;
  move: (id: string, xy: { x: number; y: number }) => void;
};

export function useWindowManager(on: boolean): [WmState, WmApi] {
  const [st, setSt] = useState<WmState>(EMPTY);
  useEffect(() => {
    if (on) return undefined;
    const t = setTimeout(() => setSt((s) => ({ ...EMPTY, wins: s.wins })), 240); // after the exit, windows go home
    return () => clearTimeout(t);
  }, [on]);
  const api = useMemo<WmApi>(
    () => ({
      unregister: (id) =>
        setSt((s) => {
          if (!s.wins[id]) return s;
          const wins = { ...s.wins };
          delete wins[id];
          return { ...s, wins };
        }),
      register: (id, title, order, lead) =>
        setSt((s) => (s.wins[id]?.title === title && s.wins[id]?.lead === lead ? s : { ...s, wins: { ...s.wins, [id]: { title, order, lead } } })),
      front: (id) => setSt((s) => (s.front === id ? s : { ...s, front: id })),
      // Shaded and maximized exclude each other: maximizing opens a shaded window, shading a maximized one restores it.
      shade: (id) => setSt((s) => ({ ...s, shade: { ...s.shade, [id]: !s.shade[id] }, max: s.max === id ? null : s.max, front: id })),
      max: (id) => setSt((s) => ({ ...s, max: s.max === id ? null : id, shade: { ...s.shade, [id]: false }, front: id })),
      close: (id) => {
        setSt((s) => ({ ...s, closed: [...s.closed, id], max: s.max === id ? null : s.max, front: s.front === id ? null : s.front }));
        requestAnimationFrame(() => document.querySelector<HTMLElement>(".screen.is-on .shelf button:last-child")?.focus());
      },
      reopen: (id) => setSt((s) => ({ ...s, closed: s.closed.filter((x) => x !== id), front: id })),
      move: (id, xy) => setSt((s) => ({ ...s, pos: { ...s.pos, [id]: xy } })),
    }),
    [],
  );
  return [st, api];
}

export type WmContext = { st: WmState; api: WmApi; on: boolean; ui: Ui; refit: () => void; frontId: string | undefined; reduced: boolean };
export const WM = createContext<WmContext | null>(null);
export const useWm = () => {
  const ctx = useContext(WM);
  if (!ctx) throw new Error("A window must live inside a screen");
  return ctx;
};

// Fits a desktop in its screen: first by scaling it down (to the reading floor) when it overflows,
// then by flattening the cascade, then by capping the windows that are really long, which scroll inside.
// Never a scroll of a few lines. Content height is measured from window bottoms, never the column's scrollHeight.
const FLOOR = 0.88; // reading floor: 14 px body text never goes below ~12 px
export function fitDesk(desk: HTMLElement | null) {
  if (!desk) return 1;
  // Measuring opens every window, and an open window has no scroll: each one goes back to where it was. Without this, the
  // first press on a button of a scrolled window that was not in front misses it.
  const tops = [...desk.querySelectorAll<HTMLElement>(".win__body")].filter((b) => b.scrollTop > 0).map((b) => [b, b.scrollTop] as const);
  const s = fit(desk);
  tops.forEach(([b, top]) => (b.scrollTop = top));
  return s;
}
/** A desk that always takes the whole screen (the blog): its windows share the room by CSS and scroll inside, so there is nothing to scale. */
function fill(desk: HTMLElement) {
  desk.removeAttribute("style");
  desk.dataset.scale = "1";
  for (const b of desk.querySelectorAll<HTMLElement>(".win__body")) {
    b.style.maxHeight = "";
    // The text of an article ends where the window ends: no fade over what is being read.
    if (b.scrollHeight > b.clientHeight + 2 && !b.closest(".win--post")) b.dataset.scroll = b.scrollTop + b.clientHeight >= b.scrollHeight - 2 ? "end" : "more";
    else delete b.dataset.scroll;
  }
  return 1;
}
function fit(desk: HTMLElement) {
  const screen = desk.parentElement!; // a desk is always rendered inside its screen
  const H = desk.clientHeight ? screen.clientHeight - (desk.offsetTop || 0) : 0;
  const W = screen.clientWidth;
  if (!H || !W) return 1;
  const mobile = matchMedia(MOBILE).matches;
  if (!mobile && desk.dataset.fit === "fill") return fill(desk);
  const wins = [...desk.querySelectorAll<HTMLElement>(".win")];
  const bodyOf = (w: HTMLElement) => w.querySelector<HTMLElement>(".win__body");
  const chromeOf = (w: HTMLElement, b: HTMLElement) => b.offsetTop + (w.querySelector<HTMLElement>("footer")?.offsetHeight || 0) + 2;
  const apply = (s: number) => {
    desk.style.width = s < 1 ? `${W / s}px` : "";
    desk.style.height = s < 1 ? `${H / s}px` : "";
    desk.style.transform = s < 1 ? `scale(${s})` : "";
    desk.dataset.scale = String(s);
  };
  const free = () =>
    wins.forEach((w) => {
      const b = bodyOf(w);
      if (!b) return;
      // A window of its own height is never capped, but it may be coming back from the whole desk.
      b.style.maxHeight = "";
      delete b.dataset.scroll;
    });
  // How tall the desk's content is: the lowest window bottom (layout boxes, not the clipped insides).
  const need = () => Math.max(0, ...wins.filter((w) => !w.classList.contains("is-max") && w.offsetParent).map((w) => w.offsetTop + w.offsetHeight));
  free();
  delete desk.dataset.flat;
  apply(1);
  let s = 1;
  // The largest scale (down to the floor) at which the desk fits; text reflows as the desk widens,
  // so this is a search, not a ratio. A little slack so it never ends in a scroll of a few pixels.
  const fits = (x: number) => {
    apply(x);
    free();
    return need() <= H / x - 8;
  };
  const shrink = () => {
    if (fits(1)) {
      s = 1;
      return;
    }
    if (!fits(FLOOR)) {
      s = FLOOR;
      return;
    }
    let lo = FLOOR, hi = 1;
    for (let k = 0; k < 6; k++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    s = lo;
    apply(s);
    free();
  };
  if (!mobile) {
    shrink();
    // Still over at the reading floor: the cascade offsets go first (they are decoration), then windows scroll.
    if (need() > H / s + 1) {
      desk.dataset.flat = "";
      shrink();
    }
  }
  const h = H / s;
  desk.style.removeProperty("--step");
  const cols = desk.querySelectorAll(".col").length;
  if (!mobile && s === 1 && cols > 1) {
    const n = need();
    if (n < h * 0.72) desk.style.setProperty("--step", `${Math.round(Math.min(96, (h - n) / cols))}px`);
  }
  // Windows that fill the desk (maximized, or the one on a phone) get the whole height.
  wins
    .filter((w) => w.classList.contains("is-max"))
    .forEach((w) => {
      const b = bodyOf(w);
      if (!b) return;
      b.style.maxHeight = `${Math.max(80, w.clientHeight - chromeOf(w, b))}px`;
      if (b.scrollHeight > b.clientHeight + 2) b.dataset.scroll = "more";
    });
  if (mobile) {
    wins
      .filter((w) => w.classList.contains("is-front"))
      .forEach((w) => {
        const b = bodyOf(w);
        if (!b) return;
        b.style.maxHeight = `${Math.max(80, H - chromeOf(w, b))}px`;
        if (b.scrollHeight > b.clientHeight + 2) b.dataset.scroll = "more";
      });
    return s;
  }
  const gap = parseFloat(getComputedStyle(desk).rowGap) || 16;
  for (const col of desk.querySelectorAll<HTMLElement>(".col")) {
    const ws = [...col.children].filter((w): w is HTMLElement => w.classList.contains("win") && !w.classList.contains("is-max"));
    if (!ws.length) continue;
    let budget = h - col.offsetTop - gap * (ws.length - 1);
    const flex: { b: HTMLElement; n: number }[] = [];
    for (const w of ws) {
      const b = bodyOf(w);
      if (!b || w.classList.contains("is-shaded") || w.dataset.fixed) {
        budget -= w.offsetHeight;
        continue;
      }
      budget -= chromeOf(w, b);
      flex.push({ b, n: b.scrollHeight });
    }
    if (flex.reduce((a, f) => a + f.n, 0) <= budget) continue;
    flex.sort((a, b) => a.n - b.n);
    let left = flex.length;
    for (const f of flex) {
      const share = budget / left;
      if (f.n <= share) {
        budget -= f.n;
        left--;
        continue;
      }
      f.b.style.maxHeight = `${Math.max(96, Math.floor(share))}px`;
      f.b.dataset.scroll = "more";
      budget -= share;
      left--;
    }
  }
  // The estimate above is conservative (overlaps, negative margins): give back any cap the desk does not need.
  for (const b of desk.querySelectorAll<HTMLElement>('.win__body[data-scroll="more"]')) {
    const was = b.style.maxHeight;
    b.style.maxHeight = "";
    if (need() <= h) delete b.dataset.scroll;
    else b.style.maxHeight = was;
  }
  return s;
}
