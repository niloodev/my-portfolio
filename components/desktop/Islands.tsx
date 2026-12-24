"use client";
// devland.3d over the whole desk: the islands of frog-devland float where the windows were, as the app does on Windows.
// The only file that brings three.js along, so it is never in the first bundle (see useIslands.ts). The order of things is
// in lib/devland/play.ts and the drawing in scene.ts; here is what the page puts over them. Labels follow the scene at
// every frame, so their places are written straight to the elements, never kept in state.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { prefersReduced } from "@/hooks/env";
import { holdable } from "@/lib/devland/hold";
import { type Box, NAMED, type PinId, place, SECRETS } from "@/lib/devland/place";
import { createPlay, EMPTY, type Play, type View } from "@/lib/devland/play";
import { createDevland, type Devland, type Spots } from "@/lib/devland/scene";
import { HOME, type Problem, PROBLEMS } from "@/lib/devland/story";
import { inLanguage, type SceneData, type SceneText } from "@/lib/devland/text";
import type { Lang } from "@/lib/site";

export type IslandsProps = {
  v: SceneData & { file: string };
  lang: Lang;
  /** The windows are gone and the visitor is here. Before that it only gets ready. */
  on: boolean;
  onReady: () => void;
  /** No WebGL, or the browser took it away. */
  onFail: () => void;
  onClose: () => void;
  /** After a yes to the last request. */
  onLeave: () => void;
};
type Game = { scene: Devland; play: Play };
/** An Esc this soon after an answer was still meant for the card. */
const ESC_CALM = 600;

/** Balanced lines are shorter than the box they were given: the box closes in on them. */
function hug(e: HTMLElement) {
  e.style.width = "";
  if (!e.offsetWidth) return;
  const css = getComputedStyle(e), text = document.createRange();
  text.selectNodeContents(e);
  e.style.width = `${Math.ceil(text.getBoundingClientRect().width + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) + 1}px`;
}

function Card({ card, t, game, fit }: { card: NonNullable<View["card"]>; t: SceneText; game: () => Game | null; fit: () => void }) {
  const { ask, danger, found } = card, c = t.cards[ask];
  const yes = useRef<HTMLButtonElement>(null), bar = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  useLayoutEffect(fit, [armed, fit]);
  useEffect(() => {
    if (!danger) return undefined;
    return holdable(yes.current!, {
      progress: (k) => {
        bar.current!.style.transform = `scaleX(${k})`;
        game()?.scene.preview(ask, k);
      },
      armed: setArmed,
      done: () => void game()?.play.answer(true),
    });
  }, [ask, danger, game]);
  const no = (
    <button key="no" type="button" className="ask__no" onClick={() => void game()?.play.answer(false)}>
      {c.no} <kbd>Esc</kbd>
    </button>
  );
  const go = (
    <button key="yes" ref={yes} type="button" className="ask__yes" onClick={danger ? undefined : () => void game()?.play.answer(true)}>
      {danger ? <i ref={bar} /> : null}
      <span aria-live="polite">{armed ? t.labels.armed : c.yes}</span> {danger ? null : <kbd>1</kbd>}
    </button>
  );
  return (
    <>
      <p className="ask__found" id="ask-found">{found}</p>
      <strong className="ask__title" id="ask-title">{c.title}</strong>
      <p className="ask__effect" id="ask-effect">{c.effect}</p>
      <code className="ask__command" id="ask-command">{c.command}</code>
      {danger ? <p className="ask__flag">{t.labels.flag}</p> : null}
      <div className="ask__acts">{danger ? [no, go] : [go, no]}</div>
    </>
  );
}

export default function Islands({ v, lang, on, onReady, onFail, onClose, onLeave }: IslandsProps) {
  const t = useMemo(() => inLanguage<SceneText>(v, lang), [v, lang]);
  const [view, setView] = useState<View>(EMPTY);
  const layer = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), game = useRef<Game | null>(null);
  const pins = useRef(new Map<PinId, HTMLElement>()), sizes = useRef(new Map<PinId, Box>()), room = useRef<Box>({ w: 1, h: 1 });
  const where = useRef<Spots | null>(null), last = useRef<Problem | null>(null), answered = useRef(0);
  const now = useRef({ view, onReady, onFail, onClose, onLeave });
  useLayoutEffect(() => {
    now.current = { view, onReady, onFail, onClose, onLeave };
  });

  const put = useCallback(() => {
    if (!where.current) return;
    const { far, by, marks } = now.current.view;
    const at = place({ where: where.current, room: room.current, far, by, marks, size: (id) => sizes.current.get(id) });
    pins.current.forEach((e, id) => {
      const p = at.get(id);
      e.style.transform = p ? `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)` : "";
      if (p?.tail !== undefined) e.style.setProperty("--tail", `${p.tail}px`);
      if (p?.at) e.dataset.at = p.at;
    });
  }, []);
  /** The sizes are only read when something changes: reading them at every frame would redo the layout. */
  const fit = useCallback(() => {
    if (canvas.current) room.current = { w: canvas.current.clientWidth, h: canvas.current.clientHeight };
    pins.current.clear();
    sizes.current.clear();
    layer.current?.querySelectorAll<HTMLElement>("[data-pin]").forEach((e) => {
      const id = e.dataset.pin as PinId;
      pins.current.set(id, e);
      if (id === "bubble") hug(e);
      if (e.offsetWidth) sizes.current.set(id, { w: e.offsetWidth, h: e.offsetHeight });
    });
    put();
  }, [put]);
  useLayoutEffect(fit, [view, on, fit]);
  const playing = useCallback(() => game.current, []);

  useEffect(() => {
    const el = canvas.current!, css = getComputedStyle(document.documentElement);
    let first = true, scene: Devland;
    const lost = () => now.current.onFail();
    try {
      scene = createDevland(el, {
        palette: (name) => css.getPropertyValue(`--frog-${name}`).trim(),
        still: prefersReduced(),
        onPick: (what) => void game.current?.play.pick(what),
        onFrame: (spots) => {
          where.current = spots;
          put();
          if (first) setTimeout(() => now.current.onReady()); // the first picture is drawn: the windows may leave
          first = false;
        },
      });
    } catch {
      lost();
      return undefined;
    }
    const play = createPlay(scene, t.words, setView, () => now.current.onLeave());
    game.current = { scene, play };
    const awake = () => scene.play(!document.hidden);
    awake();
    const sized = new ResizeObserver(fit);
    sized.observe(el);
    document.addEventListener("visibilitychange", awake);
    el.addEventListener("webglcontextlost", lost);
    return () => {
      game.current = null;
      where.current = null;
      sized.disconnect();
      document.removeEventListener("visibilitychange", awake);
      el.removeEventListener("webglcontextlost", lost);
      play.dispose();
      scene.dispose();
    };
  }, [t, put, fit]);

  useEffect(() => {
    if (!on) return;
    layer.current?.focus({ preventScroll: true }); // the button that turned it on is not there anymore
    game.current?.play.start();
  }, [on]);

  // Who is using the scene goes on from where they were. The card takes the focus itself, never one of its buttons: a key
  // that was still down must not answer it.
  useEffect(() => {
    const el = layer.current, at = document.activeElement as HTMLElement | null;
    if (!on || !el) return;
    const card = pins.current.get("card");
    if (view.card ? card?.contains(at) : at && at !== document.body && at !== el && !at.closest("[hidden]")) return;
    const chip = (p: Problem | null | undefined) => (p && view.problems.includes(p) ? pins.current.get(`chip:${p}`) : undefined);
    (view.card ? card : view.feed ? pins.current.get("feed") : view.end ? el.querySelector<HTMLElement>(".islands__again") : (chip(last.current) ?? chip(view.problems[0])) ?? el)?.focus({ preventScroll: true });
  }, [on, view]);

  const answer = (yes: boolean) => {
    answered.current = performance.now();
    void game.current?.play.answer(yes);
  };
  const card = view.card;
  useEffect(() => {
    if (!on) return undefined;
    const key = (e: KeyboardEvent) => {
      const at = document.activeElement;
      if (e.repeat || e.defaultPrevented || (at && at !== document.body && !layer.current?.contains(at))) return; // the bars have their own Esc
      if (card) {
        if (e.key === "Escape") answer(false);
        else if (e.key === "1" && !card.danger) answer(true);
      } else if (e.key === "Escape" && performance.now() - answered.current > ESC_CALM) now.current.onClose();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [on, card]);

  const hint = (p: Problem | null) => () => game.current?.scene.hint(p);
  return (
    <div ref={layer} className={"islands" + (on ? " is-on" : "")} role="region" aria-label={v.file} tabIndex={-1} inert={!on || undefined}>
      <canvas
        ref={canvas}
        className="islands__scene"
        tabIndex={0}
        role="img"
        aria-label={t.labels.canvas}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") game.current?.scene.turn(-0.3);
          if (e.key === "ArrowRight") game.current?.scene.turn(0.3);
        }}
      />
      <div className="islands__list">
        {PROBLEMS.map((p) => (
          <button
            key={p}
            data-pin={`chip:${p}`}
            type="button"
            className="islands__chip"
            hidden={!view.problems.includes(p)}
            onClick={() => {
              last.current = p;
              void game.current?.play.go(p);
            }}
            onPointerEnter={hint(p)}
            onPointerLeave={hint(null)}
            onFocus={hint(p)}
            onBlur={hint(null)}
          >
            <small>{t.names[HOME[p]]}</small>
            {t.chips[p]}
          </button>
        ))}
      </div>
      {PROBLEMS.map((p) => (
        <span key={p} data-pin={`sign:${p}`} className="islands__sign" aria-hidden="true" hidden={!view.problems.includes(p)}>
          !
        </span>
      ))}
      {NAMED.map((id) => (
        <span key={id} data-pin={`name:${id}`} className="islands__name" hidden={!view.far || Boolean(view.card) || (view.end && id === "swamp")}>
          {t.names[id]}
        </span>
      ))}
      {SECRETS.map((id) => (
        <button key={id} data-pin={`secret:${id}`} type="button" className="islands__secret" hidden={!view.idle} aria-label={t.secrets[id]} onClick={() => void game.current?.play.pick(id)} />
      ))}
      {view.marks.map(({ spot, text }, i) => (
        <span key={spot} data-pin={`mark:${i}`} className={"islands__mark" + (spot === "card" ? " is-new" : "")}>
          {text}
        </span>
      ))}
      <button data-pin="feed" type="button" className="islands__chip" hidden={!view.feed} onClick={() => game.current?.play.feed()}>
        {t.labels.feed}
      </button>
      {card ? (
        <div key={card.ask} data-pin="card" className={"ask" + (card.danger ? " is-danger" : "")} role="dialog" tabIndex={-1} aria-labelledby="ask-title" aria-describedby="ask-found ask-effect ask-command" onClickCapture={() => (answered.current = performance.now())}>
          <Card card={card} t={t} game={playing} fit={fit} />
        </div>
      ) : null}
      {view.end ? (
        <button type="button" className="islands__again" onClick={() => game.current?.play.start()}>
          {t.labels.again}
        </button>
      ) : null}
      <div aria-live="polite">
        <p data-pin="bubble" className="islands__bubble" hidden={!view.bubble}>
          {view.bubble}
        </p>
      </div>
    </div>
  );
}
