"use client";
// Reading an article: it is one screen with one long window, so what the task bar, the wheel and the keys move is that
// window, section by section. The rest of the site moves between screens (useStage), and has nothing to do here.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { prefersReduced, topInside } from "./env";

const WIN = '[data-win="post"]';
const bodyOf = () => document.querySelector<HTMLElement>(`${WIN} .win__body`);
/** Where a section starts to be the one being read: a bit above the middle of the window. */
const LINE = 0.42;
const AIR = 24;

export type Reader = {
  /** The section being read. */
  at: number;
  /** How much of the text is behind, from 0 to 1, in steps coarse enough to say "4 min left". */
  read: number;
  goTo: (i: number) => void;
  /** The desk says how the window of the article comes back to the front (from the shelf, a tab of a phone). Returns the undo. */
  onShow: (bring: () => void) => () => void;
};

/** `ids`: the sections of the article, or null on any other page. `minutes`: what the whole text takes. */
export function useReader(ids: string[] | null, minutes: number): Reader {
  const [at, setAt] = useState(0);
  const [read, setRead] = useState(0);
  const show = useRef<() => void>(() => {});
  // A section that was asked for stays the current one until the visitor scrolls: the last ones may be too short to reach the top.
  const asked = useRef(-1);
  const moved = useRef(false);
  const onShow = useCallback((bring: () => void) => {
    show.current = bring;
    return () => {
      show.current = () => {};
    };
  }, []);
  const key = ids?.join(" ") ?? null;

  const goTo = useCallback(
    (i: number, focus = true, smooth = true) => {
      const list = key?.split(" ") ?? [];
      if (!list[i]) return;
      show.current();
      asked.current = i;
      moved.current = true;
      setAt(i);
      // The window may be coming back from the shelf: it exists in the next frame.
      requestAnimationFrame(() => {
        const body = bodyOf(), title = document.getElementById(`${list[i]}-h`);
        if (!body || !title) return;
        body.scrollTo({ top: Math.max(0, topInside(title, body) - AIR), behavior: smooth && !prefersReduced() ? "smooth" : "auto" });
        if (focus) title.focus({ preventScroll: true });
      });
    },
    [key],
  );

  useEffect(() => {
    if (key === null) return undefined;
    const list = key.split(" ");
    let raf = 0;
    const spy = () => {
      raf = 0;
      const body = bodyOf();
      if (!body?.clientHeight) return;
      const room = body.scrollHeight - body.clientHeight, done = room > 0 ? body.scrollTop / room : 1;
      body.closest<HTMLElement>(WIN)?.style.setProperty("--read", done.toFixed(4));
      setRead(Math.round(done * minutes) / minutes);
      if (asked.current >= 0) return;
      const line = body.scrollTop + body.clientHeight * LINE;
      let now = 0;
      list.forEach((id, i) => {
        const title = document.getElementById(`${id}-h`);
        if (title && topInside(title, body) <= line) now = i;
      });
      setAt(room > 0 && body.scrollTop >= room - 2 ? list.length - 1 : now);
    };
    // Scroll does not bubble; the window comes and goes (shelf), so one listener on the document hears whichever is there.
    const onScroll = (e: Event) => {
      if (e.target instanceof Element && e.target.matches(`${WIN} .win__body`) && !raf) raf = requestAnimationFrame(spy);
    };
    const free = () => {
      asked.current = -1;
      moved.current = true;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      free();
      // The stage stops the wheel when nothing under it can scroll: over the desk or a small window, the article does.
      const body = bodyOf();
      if (e.defaultPrevented && body && !body.closest("[inert]")) body.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = document.activeElement as HTMLElement | null, body = bodyOf();
      if (!body || body.closest("[inert]") || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName || "") || el?.closest("[role=menu]")) return;
      if (e.key === " " && el?.closest("a, button, summary, [role=button], [role=menuitem]")) return;
      const own = el?.closest<HTMLElement>(".win__body");
      if (own && own !== body && own.scrollHeight > own.clientHeight + 2) return; // another long window has the focus
      const page = body.clientHeight * 0.85;
      const by = { ArrowDown: 56, ArrowUp: -56, PageDown: page, PageUp: -page, " ": e.shiftKey ? -page : page, Home: -body.scrollHeight, End: body.scrollHeight }[e.key];
      if (by === undefined) return;
      e.preventDefault(); // before the stage hears it
      free();
      body.scrollBy({ top: by, behavior: "auto" });
    };
    const open = (smooth: boolean) => {
      let id = location.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {}
      const i = list.indexOf(id);
      if (i >= 0) goTo(i, smooth, smooth);
    };
    const onHash = () => open(true);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    addEventListener("wheel", onWheel, { passive: true });
    addEventListener("touchstart", free, { passive: true });
    addEventListener("pointerdown", free); // the scrollbar
    addEventListener("keydown", onKey, { capture: true });
    addEventListener("resize", spy);
    addEventListener("hashchange", onHash);
    open(false);
    raf = requestAnimationFrame(spy);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("scroll", onScroll, { capture: true });
      removeEventListener("wheel", onWheel);
      removeEventListener("touchstart", free);
      removeEventListener("pointerdown", free);
      removeEventListener("keydown", onKey, { capture: true });
      removeEventListener("resize", spy);
      removeEventListener("hashchange", onHash);
    };
  }, [key, minutes, goTo]);

  // The address follows the section, so the link to copy and the other language open here. Never before the visitor moves.
  useEffect(() => {
    if (key === null || !moved.current) return;
    history.replaceState(history.state, "", `${location.pathname}${location.search}#${key.split(" ")[at]}`);
  }, [at, key]);

  return useMemo(() => ({ at, read, goTo, onShow }), [at, read, goTo, onShow]);
}
