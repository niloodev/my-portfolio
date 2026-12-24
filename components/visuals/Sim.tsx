"use client";
// onofre.exe: the visitor is the authorized person who approves or rejects what the agent proposed.
// Scripted (lib/sim.ts): no model, no network. Without JS the whole script is an ordered list in the page.
import { useEffect, useMemo, useReducer, useRef } from "react";
import { Button, Terminal } from "@niloodev/frog-ui";
import { Win } from "@/components/desktop/Win";
import { prefersReduced, useHydrated } from "@/hooks/env";
import type { SimData, T } from "@/lib/content/types";
import { busy, initial, path, simReducer } from "@/lib/sim";
import type { Lang } from "@/lib/site";

const TICK = 750;

function Script({ v, t }: { v: SimData; t: (x: T) => string }) {
  const line = (s: SimData["steps"][number], i: number) => (
    <li key={i}>
      {s.status ? <strong>{t(v.states[s.status])}: </strong> : null}
      {t(s.text)}
    </li>
  );
  return (
    <div className="sim__script">
      <p className="p">{t(v.note)}</p>
      <ol>
        <li>{t(v.ask)}</li>
        {v.steps.map(line)}
      </ol>
      {(["approve", "reject"] as const).map((k) => (
        <div key={k}>
          <p className="p">
            <strong>{t(v.labels[k])}</strong>
          </p>
          <ol>{v[k].map(line)}</ol>
        </div>
      ))}
    </div>
  );
}

export function SimWin({ v, id, order, lang }: { v: SimData & { file: string }; id: string; order: number; lang: Lang }) {
  const t = (x: T) => x[lang];
  const hydrated = useHydrated();
  const reducer = useMemo(() => simReducer(v), [v]);
  const [st, send] = useReducer(reducer, v, initial);
  const main = useRef<HTMLButtonElement>(null);
  const used = useRef(false);
  const running = busy(st);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => send(prefersReduced() ? "finish" : "tick"), prefersReduced() ? 0 : TICK);
    return () => clearTimeout(timer);
  }, [running, st.lines.length]);

  // The buttons change with the phase: whoever was using them keeps the focus (Run, then Approve).
  const start = st.phase === "idle" || st.phase === "reading";
  useEffect(() => {
    if (used.current && document.activeElement === document.body) main.current?.focus({ preventScroll: true });
  }, [start]);
  const act = (a: "run" | "approve" | "reject") => () => {
    used.current = true;
    send(a);
  };

  const { labels } = v;
  const footer = hydrated ? (
    <span className="sim__actions">
      {start ? (
        <Button ref={main} key="run" size="sm" variant="primary" aria-disabled={running || undefined} onClick={act("run")}>
          {t(labels.run)}
        </Button>
      ) : (
        <>
          <Button ref={main} key="approve" size="sm" variant={st.phase === "proposed" ? "primary" : "outline"} onClick={act("approve")}>
            {t(labels.approve)}
          </Button>
          <Button key="reject" size="sm" variant="outline" onClick={act("reject")}>
            {t(labels.reject)}
          </Button>
          {st.phase === "done" || st.phase === "rejected" ? (
            <Button key="again" size="sm" variant="ghost" onClick={act("run")}>
              {t(labels.again)}
            </Button>
          ) : null}
        </>
      )}
    </span>
  ) : null;

  const steps = path(st.phase);
  const at = steps.findIndex((x) => x === st.phase);
  return (
    <Win id={id} title={v.file} order={order} flush fixed className="win--sim" footer={footer}>
      {hydrated ? (
        <>
          <ol className="sim__states" aria-label={t(labels.states)}>
            {steps.map((x, i) => (
              <li key={x} data-state={x} className={i === at ? "is-on" : i < at ? "is-past" : ""} aria-current={i === at ? "step" : undefined}>
                {t(v.states[x])}
              </li>
            ))}
          </ol>
          <p className="sim__note">{t(v.note)}</p>
          <Terminal
            className="sim__log"
            prompt="slack>"
            label={t(labels.log)}
            lines={st.lines.map((l) => ({ id: l.id, kind: l.kind, content: (l.status ? `${t(v.states[l.status])}: ` : "") + t(l.text) }))}
          />
        </>
      ) : (
        <Script v={v} t={t} />
      )}
    </Win>
  );
}
