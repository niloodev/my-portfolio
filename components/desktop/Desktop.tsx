"use client";
// The page as a retro desktop (design/HANDOFF.md). The server renders it at the 1440x900 desk with every
// word in the HTML; on the client the desks regroup for the real viewport and the stage takes over.
// Without JS (@media (scripting: none) in app/desktop.css) the same HTML reads as a plain document.
import { useCallback, useMemo, useState } from "react";
import { GridBackground, Scanlines, type TerminalLine } from "@niloodev/frog-ui";
import { useHydrated, useViewport } from "@/hooks/env";
import { useReader } from "@/hooks/useReader";
import { useStage } from "@/hooks/useStage";
import type { Filter } from "@/components/notes/NotesDesk";
import { notesScreens } from "@/lib/notes";
import { blogScreens, buildScreens, deskFactor, nameScreens, postScreen, screenOfHash as findScreen, shortTitle } from "@/lib/desk/screens";
import { hasMail } from "@/lib/markdown";
import { unPt } from "@/lib/site";
import { DesktopIcons, MenuBar, TaskBar } from "./Chrome";
import type { DesktopData } from "./data";
import { type AppVisual, DeskAppContext, useDeskApp } from "./useDeskApp";
import { Screen } from "./Screen";
import { lsLine } from "./Shell";

export function Desktop({ data }: { data: DesktopData }) {
  const { page, ui, visuals, mirror, blog, post } = data;
  const en = unPt(page.slug);
  const home = en === "/";
  const hasNext = /^\/(work|projects)\/./.test(en);
  const viewport = useViewport();
  const f = viewport ? deskFactor(viewport.w, viewport.h) : 1;
  // The blog has screens of its own: runs of posts of the kind that the filter lets through, or one article.
  const [filter, setKind] = useState<Filter>("all");
  const screens = useMemo(
    () => blog ? blogScreens(notesScreens(filter === "all" ? blog : blog.filter((e) => e.kind === filter), page.lang), ui.overview)
      : post ? postScreen(page.h1)
      : nameScreens(buildScreens(page, home || en === "/projects", f, visuals, hasNext), ui.overview),
    [blog, post, filter, page, home, en, f, visuals, hasNext, ui.overview],
  );
  const ids = useMemo(() => screens.map((s) => s.id), [screens]);
  const screenOfHash = useCallback((hash: string) => findScreen(screens, hash), [screens]);
  // devland.3d and onofre.exe take the whole desk: the windows power off and the app comes in.
  const appVisual = visuals.find((v): v is typeof v & AppVisual => v.kind === "scene" || v.kind === "sim");
  const deskApp = useDeskApp(appVisual);
  const app = deskApp.state === "on";
  const { track, active, target, phase, resume, boot, quick, goTo, onFocusScreen } = useStage(ids, screenOfHash, { on: app, left: deskApp.quit, back: deskApp.back });
  const reader = useReader(useMemo(() => (post ? page.sections.map((s) => s.id) : null), [post, page]), page.reading?.minutes ?? 1);
  // Another kind of post is another timeline: it starts at its newest one, with the focus still on the filter.
  const setFilter = useCallback((next: Filter) => {
    history.replaceState(history.state, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: "auto" });
    setKind(next);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`.screen .kind[data-kind="${next}"]`)?.focus({ preventScroll: true }));
  }, []);
  const blogState = useMemo(() => ({ filter, setFilter }), [filter, setFilter]);
  // The section that the app opens at its end: visuals name it in English, and the mirror has the same sections in order.
  const opens = appVisual ? page.sections[(page.lang === "en" ? page.sections.map((s) => s.id) : mirror.sections).indexOf(appVisual.to)]?.id : "";
  const contactId = page.sections.find((s) => hasMail(s.blocks))?.id || "";

  // The terminal of the home and of /work starts with `ls ~/work | head -n` (3 entries on a short screen).
  const hydrated = useHydrated();
  const rows = hydrated && viewport && viewport.h < 800 ? 3 : 5;
  const seed = useMemo<TerminalLine[]>(
    () => [
      { id: "ls", kind: "command", content: `ls ~/work | head -${rows}` },
      ...data.work.slice(0, rows).map(lsLine),
      { id: "hint", kind: "output", content: <span className="ls__hint">{ui.typeHelp}</span> },
    ],
    [rows, data.work, ui.typeHelp],
  );

  // Changing language keeps the screen: the section at the same position in the other language.
  const sc = screens[target];
  const secAt = sc?.post ? (reader.at || -1) : sc?.secs.length && !sc.hero ? page.sections.findIndex((x) => x.id === sc.secs[0].id) : -1;
  const mirrorSec = secAt >= 0 ? mirror.sections[secAt] : null;
  const mirrorHref = sc?.notes && target > 0 ? `${mirror.slug}#${sc.id}` : mirrorSec ? `${mirror.slug}#${mirrorSec}` : mirror.slug;

  // The task bar of an article has its sections, which move the text and not the desk.
  const tabs = useMemo(() => (post ? page.sections.map((s) => ({ id: s.id, label: shortTitle(s.title), full: s.title })) : screens), [post, page, screens]);

  return (
    <DeskAppContext.Provider value={deskApp.context}>
      <a className="skip" href="#main">
        {ui.skip}
      </a>
      <MenuBar data={data} mirrorHref={mirrorHref} />
      {home && <DesktopIcons data={data} contactId={contactId} onContact={() => goTo(screenOfHash(`#${contactId}`))} />}
      <main id="main" className={"track" + (home ? " track--home" : blog || post ? " track--notes" : "")} ref={track}>
        <div className="stage" data-boot={boot ? "" : undefined} data-app={app ? "" : undefined}>
          <GridBackground fade />
          {appVisual && deskApp.App ? (
            <deskApp.App v={appVisual} lang={page.lang} on={app} onReady={deskApp.ready} onFail={deskApp.fail} onClose={deskApp.back} onLeave={() => goTo(screenOfHash(`#${opens}`))} />
          ) : null}
          {screens.map((s, i) => (
            <Screen
              key={s.id}
              sc={s}
              i={i}
              last={i === screens.length - 1 && !s.hero}
              current={i === active}
              on={i === active && phase === "on" && !app}
              resume={i === active && resume}
              boot={i === active && boot}
              quick={i === active && quick}
              covered={app}
              data={data}
              seed={seed}
              onFocusScreen={onFocusScreen}
              blog={blogState}
              reader={reader}
            />
          ))}
          <Scanlines vignette />
        </div>
      </main>
      <TaskBar data={data} screens={tabs} target={post ? reader.at : target} goTo={post ? reader.goTo : goTo} app={app && appVisual ? { name: appVisual.file, close: deskApp.back } : null} />
    </DeskAppContext.Provider>
  );
}
