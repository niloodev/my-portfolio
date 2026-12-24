"use client";
// onofre.exe over the whole desk: the four parts of the agent, one window each, and the request that goes from one to the
// other. What can happen is in lib/onofre/story.ts (scripted: no model, no network); here is how it looks.
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { Button, Window } from "@niloodev/frog-ui";
import { prefersReduced } from "@/hooks/env";
import { inLanguage } from "@/lib/content/language";
import { type Action, at, type Call, clock, history, initial, MAX_CALLS, type Place, PLACES, type Read, reduce, type State, TOOLS, turn } from "@/lib/onofre/story";
import type { SimText } from "@/lib/onofre/text";
import type { AppProps, AppVisual } from "./useDeskApp";

/** How long the worker takes: enough to read that nobody else can take the task. */
const WORK = 1800;
type Part = { s: State; t: SimText; act: (a: Action) => void };

function Line({ who, when, text, post }: { who: string; when: string; text: string; post?: boolean }) {
  return (
    <li className={post ? "chat__post" : undefined}>
      <span className="chat__who">
        {who} <small>{when}</small>
      </span>
      <p>{text}</p>
    </li>
  );
}

function Chat({ s, t, act }: Part) {
  const { labels } = t, states = history(s), sent = s.phase !== "ask" && s.phase !== "stopped";
  const decided = states.includes("approved") ? "approved" : states.includes("rejected") ? "rejected" : null;
  return (
    <>
      <ol className="chat">
        <Line who={labels.team} when="17:38" text={t.team.before} />
        {sent ? (
          <Line who={labels.you} when={`17:41 · ${labels.verified}`} text={t.ask} />
        ) : null}
        {states.length ? (
          <li>
            <span className="chat__who">
              {labels.bot} <small>{clock("proposed")}</small>
            </span>
            <p>{t.proposal}</p>
            <blockquote>{t.draft}</blockquote>
            {decided ? (
              <p className={`xstate is-${decided}`}>
                {t.states[decided]} · {t.by[decided]} · {clock(decided)}
              </p>
            ) : (
              <span className="xray__acts">
                <Button variant="primary" onClick={() => act("approve")}>
                  {labels.approve}
                </Button>
                <Button variant="outline" onClick={() => act("reject")}>
                  {labels.reject}
                </Button>
              </span>
            )}
          </li>
        ) : null}
        {s.phase === "done" ? (
          <Line who={labels.channel} when={clock("done")} text={t.draft} post />
        ) : null}
        {s.phase === "done" || s.phase === "rejected" ? <Line who={labels.team} when="17:59" text={t.team[s.phase]} /> : null}
      </ol>
      {sent ? null : (
        <div className="chat__write">
          <p>{t.ask}</p>
          <Button variant="primary" onClick={() => act("send")}>
            {s.phase === "stopped" ? labels.resend : labels.send}
          </Button>
        </div>
      )}
    </>
  );
}

function Model({ s, t, act }: Part) {
  const { labels } = t, stack = useRef<HTMLOListElement>(null), n = s.calls.length;
  useLayoutEffect(() => {
    if (stack.current) stack.current.scrollTop = stack.current.scrollHeight;
  }, [n]);
  const back = ({ tool, back }: Call) => (back === "filed" ? null : back === "result" ? t.results[tool as Read] : t.results[back]);
  const idle = s.phase === "ask" ? labels.waiting : s.phase === "stopped" ? labels.stopped : labels.filed;
  return (
    <>
      <p className="calls">
        <span className="calls__pips" aria-hidden="true">
          {Array.from({ length: MAX_CALLS }, (_, i) => (
            <i key={i} className={i < n ? "is-used" : ""} />
          ))}
        </span>
        {n}/{MAX_CALLS} {labels.calls}
      </p>
      <p className="xray__label" id="xray-stack">
        {labels.stack}
      </p>
      <ol className="stack" ref={stack} aria-labelledby="xray-stack">
        {(["rules", "tools", "request"] as const)
          .filter((k) => k !== "request" || s.phase !== "ask")
          .map((k) => (
            <li key={k}>
              <small>{t.fixed[k].tag}</small>
              <span>{t.fixed[k].text}</span>
            </li>
          ))}
        {s.calls.map((c, i) => (
          <li key={i} className={"stack__call is-" + c.back}>
            <small>
              <b>{t.tools[c.tool].name}</b>
              {c.back === "filed" ? labels.recorded : labels.returned}
            </small>
            <span>{back(c) ?? t.draft}</span>
          </li>
        ))}
      </ol>
      {s.phase === "thinking" ? (
        <div className="tools" role="group" aria-labelledby="xray-next">
          <p className="xray__label" id="xray-next">
            {labels.next}
          </p>
          {TOOLS.map((tool) => (
            <button key={tool} type="button" className={"tool" + (tool === "propose" ? " tool--propose" : "")} onClick={() => act({ use: tool })}>
              <code>{t.tools[tool].name}</code>
              <small>{t.tools[tool].what}</small>
            </button>
          ))}
          <p className="tools__missing">{labels.missing}</p>
        </div>
      ) : (
        <p className="xray__idle">{idle}</p>
      )}
    </>
  );
}

function Db({ s, t, act }: Part) {
  const { labels } = t, states = history(s), over = s.phase === "done" || s.phase === "rejected";
  if (!states.length) return <p className="xray__idle">{labels.nothing}</p>;
  return (
    <>
      <p className="xray__label">{labels.number}</p>
      <ol className="rows">
        {states.map((x) => (
          <li key={x}>
            <span>{clock(x)}</span>
            <strong className={`xstate is-${x}`}>{t.states[x]}</strong>
            <span>{t.by[x]}</span>
          </li>
        ))}
      </ol>
      <span className="xray__acts">
        <Button size="sm" variant="outline" onClick={() => act("force")}>
          {over ? labels.erase : labels.force}
        </Button>
      </span>
      {s.refused ? <p className="xray__no">{labels[s.refused]}</p> : null}
    </>
  );
}

function Worker({ s, t, act }: Part) {
  const { labels } = t, states = history(s), took = states.includes("executing");
  return (
    <>
      <ol className="job">
        {took ? <li>{labels.took}</li> : null}
        {s.phase === "done" ? <li className="is-ok">{labels.posted}</li> : null}
        {s.empty ? <li>{labels[s.empty]}</li> : null}
        {took || s.empty ? null : <li>{labels.sleeping}</li>}
      </ol>
      <span className="xray__acts">
        <Button size="sm" variant={s.phase === "approved" ? "primary" : "outline"} loading={s.phase === "executing"} onClick={() => act("look")}>
          {labels.look}
        </Button>
      </span>
    </>
  );
}

const PARTS: Record<Place, (p: Part) => ReactNode> = { chat: Chat, model: Model, db: Db, worker: Worker };

export default function Xray({ v, lang, on, onReady, onClose, onLeave }: AppProps<Extract<AppVisual, { kind: "sim" }>>) {
  const t = useMemo(() => inLanguage<SimText>(v, lang), [v, lang]);
  const { labels } = t;
  const [s, send] = useReducer(reduce, initial);
  const [inside, setInside] = useState<Place | null>(null);
  const [seen, setSeen] = useState<Place | null>(null); // the window a phone shows, when the visitor picks another one
  const layer = useRef<HTMLDivElement>(null), packet = useRef<HTMLSpanElement>(null);
  const here = at(s), next = turn(s), shown = seen ?? (s.phase === "approved" ? "worker" : here), over = s.phase === "done" || s.phase === "rejected";

  useEffect(onReady, [onReady]);
  useEffect(() => {
    if (on) layer.current?.focus({ preventScroll: true }); // the button that opened it is not there anymore
  }, [on]);
  useEffect(() => {
    if (s.phase !== "executing") return undefined;
    const timer = setTimeout(() => send("finish"), prefersReduced() ? 0 : WORK);
    return () => clearTimeout(timer);
  }, [s.phase]);
  useEffect(() => {
    if (!on) return undefined;
    const key = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (e.key !== "Escape" || e.repeat || e.defaultPrevented || (el && el !== document.body && !layer.current?.contains(el))) return; // the bars have their own Esc
      onClose();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [on, onClose]);

  const act = useCallback((a: Action) => {
    setInside(null);
    setSeen(null);
    send(a);
  }, []);
  // A button that was used may be gone: whoever pressed it goes on from the window where the story goes on.
  useEffect(() => {
    if (on && document.activeElement === document.body) (layer.current?.querySelector<HTMLElement>(`[data-part="${next ?? "chat"}"]`) ?? layer.current)?.focus({ preventScroll: true });
  }, [on, s, next]);

  useLayoutEffect(() => {
    const chat = layer.current!.querySelector('[data-part="chat"] .xwin__body')!;
    chat.scrollTop = chat.scrollHeight; // the last message is the one that matters
  }, [s.phase]);

  // The request sits on the top edge of the window where it is.
  useLayoutEffect(() => {
    const el = layer.current!;
    const put = () => {
      const win = el.querySelector<HTMLElement>(`[data-part="${here}"]`), chip = packet.current;
      if (!win || !chip) return;
      const a = el.getBoundingClientRect(), b = win.getBoundingClientRect();
      chip.style.transform = `translate(${Math.round(b.left - a.left + b.width / 2 - chip.offsetWidth / 2)}px, ${Math.round(b.top - a.top - chip.offsetHeight / 2)}px)`;
    };
    put();
    const sized = new ResizeObserver(put);
    sized.observe(el);
    return () => sized.disconnect();
  }, [here, s.phase]);

  const states = history(s);
  const name = s.phase === "done" ? labels.summary : states.length ? t.states[states[states.length - 1]] : labels.request;
  return (
    <div ref={layer} className={"xray" + (on ? " is-on" : "")} role="region" aria-label={v.file} tabIndex={-1} inert={!on || undefined}>
      <div className="xray__top">
        <p className="xray__say" role="status" aria-label={labels.said}>
          <strong aria-hidden="true">onofre&gt;</strong> {s.say.map((k) => t.says[k]).join(" ")}
        </p>
        {over ? (
          <span className="xray__acts">
            <Button variant="primary" onClick={onLeave}>
              {labels.leave}
            </Button>
            <Button variant="outline" onClick={() => act("restart")}>
              {labels.again}
            </Button>
          </span>
        ) : (
          <span className="xray__clock">{clock(s)}</span>
        )}
      </div>
      <div className="xray__tabs" role="group" aria-label={v.file}>
        {PLACES.map((p) => (
          <button key={p} type="button" className={"xray__tab" + (p === shown ? " is-on" : "") + (p === next ? " is-next" : "")} aria-pressed={p === shown} onClick={() => setSeen(p)}>
            {t.windows[p].file}
          </button>
        ))}
      </div>
      <div className="xray__desk">
        {PLACES.map((p) => {
          const Body = PARTS[p], w = t.windows[p], open = inside === p;
          return (
            <section key={p} data-part={p} className={`xwin xwin--${p}` + (p === next ? " is-next" : "") + (p === shown ? " is-shown" : "")} aria-label={p === next ? `${w.file}, ${labels.yourTurn}` : w.file} tabIndex={-1}>
              <Window
                title={w.file}
                active={p === next}
                flush
                titlebarProps={{ dots: false, flush: true, className: "xwin__bar" }}
                aside={
                  <button type="button" className="xwin__inside" aria-expanded={open} aria-label={`${open ? labels.outside : labels.inside}: ${w.file}`} onClick={() => setInside(open ? null : p)}>
                    {open ? labels.outside : labels.inside}
                  </button>
                }
              >
                <div className="xwin__body">
                  <p className="xwin__what">{w.what}</p>
                  {open ? (
                    <div className="xcode">
                      <pre>
                        <code>{w.code}</code>
                      </pre>
                      <p>{w.why}</p>
                    </div>
                  ) : (
                    <Body s={s} t={t} act={act} />
                  )}
                </div>
              </Window>
            </section>
          );
        })}
      </div>
      <span ref={packet} className={`xray__packet is-${s.phase}`} aria-hidden="true">
        {name}
      </span>
      <p className="xray__note">{t.note}</p>
    </div>
  );
}
