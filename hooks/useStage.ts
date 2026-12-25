"use client";
// The stage (design/STAGE.md, v6 timings and the v7 wheel note), ported from design/prototype/app.js.
// One viewport of scroll per screen (the hero a bit shorter). Switching powers the old windows off and the
// new ones on. The wheel switches screens itself (one gesture, one screen); native scroll (scrollbar, touch)
// keeps the step mapping with a 60 ms hold; deliberate moves (wheel, keys, tabs, links) skip the hold.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReduced } from "./env";

export type Phase = "on" | "off";

/** Room left to scroll in the direction of dy, in the nearest scrollable box inside the active screen. */
function roomInside(el: Element, dy: number) {
  for (let n: Element | null = el; n && !n.classList.contains("screen"); n = n.parentElement) {
    const { overflowY } = getComputedStyle(n);
    if (!/(auto|scroll)/.test(overflowY) || n.scrollHeight <= n.clientHeight + 1) continue;
    const room = dy > 0 ? n.scrollHeight - n.clientHeight - n.scrollTop : n.scrollTop;
    if (room > 1) return room;
  }
  return 0;
}

const screens = () => document.querySelectorAll<HTMLElement>(".screen");
/** A screen opens at the top of its windows when coming forward, at the bottom when coming back. */
const scrollBodies = (i: number, dir: number) =>
  screens()[i]?.querySelectorAll<HTMLElement>(".win__body").forEach((b) => {
    b.scrollTop = dir > 0 ? 0 : b.scrollHeight;
  });

/** What may be running over the screens (devland.3d, onofre.exe): the wheel, the keys and the scroll are not for them meanwhile, only a deliberate move is. */
export type Over = {
  on: boolean;
  /** The stage goes to another screen. */
  left: () => void;
  /** The visitor asked for the screen that is already here. */
  back: () => void;
};

export function useStage(ids: string[], screenOfHash: (hash: string) => number, over: Over) {
  const count = ids.length;
  const track = useRef<HTMLElement>(null);
  const geo = useRef<{ starts: number[]; top: number }>({ starts: [], top: 0 });
  const [active, setActive] = useState(0);
  const [target, setTarget] = useState(0);
  const [phase, setPhase] = useState<Phase>("on");
  const [resume, setResume] = useState(false);
  const [boot, setBoot] = useState(true);
  const [quick, setQuick] = useState(false);
  const phaseRef = useRef<Phase>("on");
  const offAt = useRef(0);
  const offMs = useRef(160);
  const go = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };
  const activeRef = useRef(0);
  const shown = useRef(0);
  const dir = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const first = useRef(true);
  const raf = useRef(0);
  const pendingFocus = useRef(-1);
  const gesture = useRef({ last: -1e9, locked: false, acc: 0 });
  const explicit = useRef(false);
  const idsRef = useRef(ids);
  const hashRef = useRef(screenOfHash);
  const overRef = useRef(over);
  useLayoutEffect(() => {
    overRef.current = over;
    idsRef.current = ids;
    hashRef.current = screenOfHash;
  });

  const resetBodies = useCallback((i: number) => scrollBodies(i, dir.current), []);

  const measure = useCallback(() => {
    const vh = innerHeight;
    const starts: number[] = [];
    let cursor = 0;
    for (let i = 0; i < count; i++) {
      starts.push(cursor);
      cursor += Math.round(vh * (i === 0 ? 0.85 : 1));
    }
    if (track.current) track.current.style.height = `${cursor + vh}px`;
    const top = track.current ? track.current.getBoundingClientRect().top + scrollY : 0;
    geo.current = { starts, top };
  }, [count]);

  // Focus lands on the heading of the window in front (the contact on a screen that has it), else the first one.
  const focusScreen = useCallback((i: number) => {
    const sc = screens()[i];
    (sc?.querySelector<HTMLElement>(".win.is-front h1, .win.is-front h2") || sc?.querySelector<HTMLElement>("h1, h2"))?.focus({ preventScroll: true });
  }, []);

  // A crossing only powers the screen off if it holds for 60 ms; an exit already running is never restarted;
  // coming back while the exit is still a bloom (< 64 ms) brings the screen back without a new power-on.
  // The tab and the hash change only when the switch is confirmed, never on a passing crossing.
  const commit = useCallback((idx: number) => {
    const confirm = (i: number) => {
      setTarget(i);
      overRef.current.left();
      history.replaceState(history.state, "", `${location.pathname}${location.search}#${idsRef.current[i]}`);
    };
    dir.current = idx >= activeRef.current ? 1 : -1;
    activeRef.current = idx;
    clearTimeout(timer.current);
    const hold = explicit.current ? 0 : 60;
    explicit.current = false;
    if (first.current) {
      // The visit's own hash stays as it came (the desks may still regroup for the real viewport and
      // resolve it again); a hash is only written once the visitor moves.
      setTarget(idx);
      resetBodies(idx);
      shown.current = idx;
      setActive(idx);
      go("on");
      return;
    }
    if (prefersReduced()) {
      timer.current = setTimeout(() => {
        const i = activeRef.current;
        confirm(i);
        resetBodies(i);
        shown.current = i;
        setActive(i);
        go("on");
      }, hold);
      return;
    }
    setBoot(false);
    if (idx === shown.current) {
      confirm(idx);
      if (phaseRef.current === "off") {
        setResume(performance.now() - offAt.current < 64);
        go("on");
      }
      return;
    }
    // After a cut exit (paging fast), the next screen comes in with a short fade, not a full CRT flash.
    const finish = () => {
      const i = activeRef.current;
      resetBodies(i);
      shown.current = i;
      setResume(false);
      setQuick(offMs.current === 0);
      setActive(i);
      go("on");
    };
    if (phaseRef.current === "off") {
      confirm(idx);
      timer.current = setTimeout(finish, Math.max(0, offMs.current - (performance.now() - offAt.current)));
      return;
    }
    timer.current = setTimeout(() => {
      confirm(activeRef.current);
      // Decided now, at power-off: a screen that settled during the hold leaves through the tube.
      offMs.current = document.querySelector(".screen.is-on")?.hasAttribute("data-settled") ? 160 : 0;
      offAt.current = performance.now();
      setResume(false);
      go("off");
      timer.current = setTimeout(finish, offMs.current);
    }, hold);
  }, [resetBodies]);

  const update = useCallback(() => {
    raf.current = 0;
    const { starts, top } = geo.current;
    if (!starts.length || (overRef.current.on && !explicit.current)) return;
    const y = Math.max(0, scrollY - top);
    const guard = 6;
    let raw = 0;
    for (let i = 0; i < starts.length; i++) if (y >= starts[i]) raw = i;
    let idx = activeRef.current;
    if (first.current) idx = raw;
    else if (raw > idx && y >= starts[raw] + guard) idx = raw;
    else if (raw < idx && y <= starts[idx] - guard) idx = raw;
    if (idx !== activeRef.current || first.current) commit(idx);
    first.current = false;
  }, [commit]);

  const goTo = useCallback((i: number, focus = true) => {
    const { starts, top } = geo.current;
    if (i < 0 || i >= starts.length) return;
    if (i === activeRef.current) overRef.current.back();
    explicit.current = true; // a deliberate move (wheel gesture, key, tab, link): no hysteresis hold
    scrollTo({ top: top + starts[i] + 8, behavior: "auto" });
    if (focus) pendingFocus.current = i;
  }, []);

  // The page may have scrolled under what was over it: it goes back to the screen that is here.
  useEffect(() => {
    if (!over.on) return undefined;
    explicit.current = false;
    return () => {
      const { starts, top } = geo.current, i = activeRef.current;
      if (scrollY < top + starts[i] || scrollY >= top + (starts[i + 1] ?? Infinity)) scrollTo({ top: top + starts[i] + 8, behavior: "auto" });
    };
  }, [over.on]);

  useEffect(() => {
    if (phase === "on" && pendingFocus.current === active) {
      pendingFocus.current = -1;
      focusScreen(active);
    }
  }, [active, phase, focusScreen]);

  // On mount, and again whenever the desks regroup (the server laid them out for 1440x900): the hash
  // (a section id, from the visit or written by a move) picks the screen in the new grouping.
  const idsKey = ids.join(" ");
  useLayoutEffect(() => {
    first.current = true;
    measure();
    const h = hashRef.current(location.hash);
    if (h > 0) scrollTo({ top: geo.current.top + geo.current.starts[h] + 8, behavior: "auto" });
    update();
    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      update();
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      clearTimeout(timer.current);
      cancelAnimationFrame(raf.current);
    };
  }, [measure, update, idsKey]);

  // The browser scrolls to the #section of the address by itself, and also moves the stage, which hides the tabs
  // of a phone under the menu bar. Only the page scrolls: the stage always goes back to its top.
  useEffect(() => {
    const stage = track.current?.querySelector(".stage");
    if (!stage) return undefined;
    const back = () => {
      if (stage.scrollTop) stage.scrollTop = 0;
    };
    back();
    stage.addEventListener("scroll", back, { passive: true });
    return () => stage.removeEventListener("scroll", back);
  }, []);

  // The wheel switches screens itself: one gesture, one screen. The browser never animates the page under it
  // (its smooth scrolling kept running past the next boundary, and the stage ping-ponged between screens).
  // A long window scrolls inside first; the gesture only switches at its edge. A pause of 220 ms ends a gesture.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const g = gesture.current;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (!dy) return;
      if (e.timeStamp - g.last > 220) {
        g.locked = false;
        g.acc = 0;
      }
      g.last = e.timeStamp;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("[role=menu], .frog-popup")) return; // an open menu scrolls by itself
      if (!g.locked && target && roomInside(target, dy) > 1) {
        g.acc = 0;
        return; // a window (or the terminal inside it) scrolls; the page does not move
      }
      e.preventDefault();
      if (g.locked || overRef.current.on) return;
      if (Math.sign(dy) !== Math.sign(g.acc)) g.acc = 0;
      g.acc += dy;
      if (Math.abs(g.acc) < 50) return;
      g.locked = true;
      g.acc = 0;
      goTo(activeRef.current + Math.sign(dy), false);
    };
    addEventListener("wheel", onWheel, { passive: false });
    return () => removeEventListener("wheel", onWheel);
  }, [goTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = document.activeElement as HTMLElement | null;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName || "") || el?.isContentEditable) return;
      if (e.key === " " && el?.closest("a, button, summary, [role=button], [role=menuitem]")) return;
      if (el?.closest("[role=menu]")) return;
      const i = activeRef.current;
      const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (down || up) {
        // A long window scrolls first (the focused one, else the one in front); the screen changes at its edge.
        const body = el?.closest<HTMLElement>(".screen.is-on .win__body") || screens()[i]?.querySelector<HTMLElement>(".win.is-front .win__body");
        const room = body ? (down ? body.scrollHeight - body.clientHeight - body.scrollTop : body.scrollTop) : 0;
        e.preventDefault();
        if (overRef.current.on) return;
        if (body && room > 2) {
          const step = e.key.startsWith("Arrow") ? 48 : Math.round(body.clientHeight * 0.85);
          body.scrollBy({ top: (down ? 1 : -1) * Math.min(step, room) });
          return;
        }
        goTo(i + (down ? 1 : -1));
      } else if (e.key === "Home") {
        e.preventDefault();
        if (!overRef.current.on) goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        if (!overRef.current.on) goTo(count - 1);
      }
    };
    const onHash = () => {
      const h = hashRef.current(location.hash);
      if (h >= 0) goTo(h);
    };
    addEventListener("keydown", onKey);
    addEventListener("hashchange", onHash);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("hashchange", onHash);
    };
  }, [goTo, count]);

  const onFocusScreen = useCallback(
    (i: number) => () => {
      if (i !== activeRef.current) goTo(i, false);
    },
    [goTo],
  );
  return { track, active, target, phase, resume, boot, quick, goTo, onFocusScreen };
}
