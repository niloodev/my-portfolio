"use client";
// devland.3d before it runs: a picture of the scene and the card that asks for permission, as the app does. The scene
// itself (desktop/Islands.tsx) takes the whole desk after a yes. After a no, on failure and without JS, the same story is text.
import Image from "next/image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@niloodev/frog-ui";
import { useIslandsContext } from "@/components/desktop/useIslands";
import { Win } from "@/components/desktop/Win";
import { useWm } from "@/components/desktop/wm";
import { useHydrated } from "@/hooks/env";
import type { Visual } from "@/lib/content/types";
import { visualHash } from "@/lib/desk/screens";
import { ASKS, HOME, PROBLEMS } from "@/lib/devland/story";
import { inLanguage, type SceneText } from "@/lib/devland/text";
import type { Lang } from "@/lib/site";

const PICTURE = { src: "/projects/devland-3d.png", width: 1600, height: 800 };

function Story({ t }: { t: SceneText }) {
  return (
    <>
      <ul className="scene__story">
        {PROBLEMS.map((p) => (
          <li key={p}>
            <strong>
              {t.names[HOME[p]]}: {t.chips[p]}
            </strong>
            <p className="p">{t.words.found[p]}</p>
            {ASKS[p].map((a) => (
              <p key={a} className="p">
                {t.cards[a].title} {t.cards[a].effect} <code>{t.cards[a].command}</code> {t.labels.withYes}: {t.words.done[a]}
              </p>
            ))}
          </li>
        ))}
      </ul>
      <p className="p">{t.words.never}</p>
    </>
  );
}

export function SceneWin({ v, id, order, lang }: { v: Extract<Visual, { kind: "scene" }>; id: string; order: number; lang: Lang }) {
  const t = useMemo(() => inLanguage<SceneText>(v, lang), [v, lang]);
  const hydrated = useHydrated();
  const { state, returned, run } = useIslandsContext();
  const { api, on, refit } = useWm();
  const [refused, setRefused] = useState(false);
  const main = useRef<HTMLButtonElement>(null);
  const used = useRef(false);
  const failed = state === "failed", text = !hydrated || refused || failed;
  const hash = visualHash(v);
  useLayoutEffect(refit, [text, refit]); // the story is much longer than the card: the window has to fit the desk again

  // Whoever comes for it (the icon and the terminal of the home, the link on the picture) finds it in front, as soon as
  // its screen is on: the windows of a screen that is off go back to their places.
  const wanted = useRef(false);
  useEffect(() => {
    const look = () => {
      if (location.hash === `#${hash}`) wanted.current = true;
      if (!on || !wanted.current) return;
      wanted.current = false;
      api.front(id);
    };
    look();
    addEventListener("hashchange", look);
    return () => removeEventListener("hashchange", look);
  }, [on, api, id, hash]);

  // Back from the islands, the focus is where it was: on the button that turned them on.
  const seen = useRef(returned);
  useEffect(() => {
    if (seen.current === returned) return undefined;
    seen.current = returned;
    api.front(id);
    const timer = setTimeout(() => main.current?.focus({ preventScroll: true }), 120); // the window is powering on
    return () => clearTimeout(timer);
  }, [returned, api, id]);
  useEffect(() => {
    if (used.current && text && document.activeElement === document.body) main.current?.focus({ preventScroll: true });
  }, [text]);

  const loading = state === "loading";
  const start = (label: string) => (
    <Button ref={main} variant="primary" loading={loading} onClick={() => ((used.current = true), run())}>
      {loading ? t.labels.loading : label}
    </Button>
  );
  return (
    <Win id={id} title={v.file} order={order} flush className="win--scene">
      <div id={hash} className="scene">
        <Image className="scene__picture" {...PICTURE} sizes="(max-width: 700px) 100vw, 40vw" alt={t.labels.picture} />
        <div className="scene__text">
          <p className="p">{text && hydrated ? (failed ? t.labels.failed : t.labels.refused) : t.lead}</p>
          {text ? (
            <>
              {hydrated ? <p className="scene__acts">{start(t.labels.anyway)}</p> : null}
              <Story t={t} />
            </>
          ) : (
            <div className="scene__ask" role="group" aria-labelledby={`${hash}-ask`}>
              <strong id={`${hash}-ask`}>{t.ask.title}</strong>
              <p>{t.ask.effect}</p>
              <span className="scene__acts">
                {start(t.ask.yes)}
                {loading ? null : (
                  <Button variant="outline" onClick={() => ((used.current = true), setRefused(true))}>
                    {t.ask.no}
                  </Button>
                )}
              </span>
            </div>
          )}
          <span className="sr-only" role="status">
            {loading ? t.labels.loading : ""}
          </span>
        </div>
      </div>
    </Win>
  );
}
