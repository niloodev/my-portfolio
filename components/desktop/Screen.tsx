"use client";
// One screen = one desktop with its own window manager. Ported from design/prototype/app.js (Screen).
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button, UndoIcon, type TerminalLine } from "@niloodev/frog-ui";
import { MOBILE, prefersReduced, useReducedMotion } from "@/hooks/env";
import type { TaskScreen } from "@/lib/desk/screens";
import type { DesktopData } from "./data";
import { ArticleDesk } from "@/components/notes/ArticleDesk";
import { NotesDesk, type BlogState } from "@/components/notes/NotesDesk";
import type { Reader } from "@/hooks/useReader";
import { HeroDesk, SectionDesk } from "./Desks";
import { WM, fitDesk, useWindowManager, type WmContext } from "./wm";

type Props = {
  sc: TaskScreen;
  i: number;
  last: boolean;
  /** This is the active screen (powered on, or powering off/on). */
  current: boolean;
  /** Powered on and showing. */
  on: boolean;
  // Facts of the power-on, given only to the current screen so the others keep equal props and skip rendering.
  resume: boolean;
  boot: boolean;
  quick: boolean;
  /** Something else has the whole desk (devland.3d, onofre.exe): nothing here can be reached. */
  covered: boolean;
  data: DesktopData;
  seed: TerminalLine[];
  onFocusScreen: (i: number) => () => void;
  /** The filter of the blog, the same in all of its screens. */
  blog: BlogState;
  reader: Reader;
};

export const Screen = memo(function Screen({ sc, i, last, current, on, resume, boot, quick, covered, data, seed, onFocusScreen, blog, reader }: Props) {
  const { ui } = data;
  const reduced = useReducedMotion();
  // A screen whose power-on has not finished leaves with a cut, never from a full-brightness frame.
  const [settled, setSettled] = useState(true);
  const count = useRef(1);
  const [st, api] = useWindowManager(on);
  // Read when the screen powers on, as the prototype does (not a reason to restart the power-on).
  const powerOn = useRef({ resume, quick, boot });
  useLayoutEffect(() => {
    powerOn.current = { resume, quick, boot };
  });
  useEffect(() => {
    if (!on) return undefined;
    const p = powerOn.current;
    const instant = p.resume || prefersReduced();
    const start = setTimeout(() => setSettled(instant), 0);
    const done = instant
      ? undefined
      : setTimeout(() => setSettled(true), p.quick ? 140 : 70 + Math.min((count.current - 1) * 55, 165) + (p.boot ? 560 : 320) + 20);
    return () => {
      clearTimeout(start);
      clearTimeout(done);
    };
  }, [on]);
  const deskRef = useRef<HTMLElement>(null);
  const refit = useCallback(() => {
    fitDesk(deskRef.current?.querySelector<HTMLElement>(".desk") ?? null);
  }, []);
  useLayoutEffect(() => {
    refit();
  }, [st.front, st.shade, st.max, st.closed, refit]);
  useEffect(() => {
    let raf = 0;
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(refit);
    };
    document.fonts?.ready.then(later);
    addEventListener("resize", later);
    const mq = matchMedia(MOBILE);
    mq.addEventListener("change", later);
    return () => {
      removeEventListener("resize", later);
      mq.removeEventListener("change", later);
      cancelAnimationFrame(raf);
    };
  }, [refit]);
  const wins = Object.entries(st.wins).sort((a, b) => a[1].order - b[1].order);
  const visible = wins.filter(([id]) => !st.closed.includes(id));
  useLayoutEffect(() => {
    count.current = Math.max(1, visible.length);
  });
  useEffect(() => {
    if (!on || !st.max) return undefined;
    const max = st.max;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") api.max(max);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [on, st.max, api]);
  const frontId = st.front || (visible.find(([, w]) => w.lead) || visible[0])?.[0];
  const ctx = useMemo<WmContext>(() => ({ st, api, on, ui, refit, frontId, reduced }), [st, api, on, ui, refit, frontId, reduced]);
  return (
    <WM.Provider value={ctx}>
      <section
        id={sc.id}
        inert={covered || undefined}
        onFocusCapture={onFocusScreen(i)}
        aria-labelledby={sc.hero ? undefined : `${sc.notes || sc.post ? sc.id : sc.secs[0].id}-h`}
        className={"screen" + (current ? " is-on" : "")}
        ref={deskRef}
        data-settled={settled ? "" : undefined}
        data-resume={resume ? "" : undefined}
        data-quick={quick ? "" : undefined}
      >
        {visible.length > 1 && (
          <div className="switch" role="group" aria-label={ui.windows}>
            {visible.map(([id, w]) => (
              <button key={id} type="button" className={"switch__item" + (id === frontId ? " is-on" : "")} aria-pressed={id === frontId} onClick={() => api.front(id)}>
                {w.title}
              </button>
            ))}
          </div>
        )}
        {sc.notes ? (
          <NotesDesk screen={sc.notes} first={i === 0} data={data} blog={blog} />
        ) : sc.post ? (
          <ArticleDesk data={data} reader={reader} />
        ) : sc.hero ? (
          <HeroDesk sc={sc} data={data} seed={seed} />
        ) : (
          <SectionDesk sc={sc} data={data} last={last} />
        )}
        {st.closed.length > 0 && (
          <div className="shelf" role="group" aria-label={ui.closed}>
            {st.closed.map((id) => (
              <Button key={id} size="sm" variant="outline" onClick={() => api.reopen(id)} aria-label={`${ui.reopen}: ${st.wins[id]?.title || id}`}>
                <UndoIcon size={14} /> {st.wins[id]?.title || id}
              </Button>
            ))}
          </div>
        )}
      </section>
    </WM.Provider>
  );
});
