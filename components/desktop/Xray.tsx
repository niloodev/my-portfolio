"use client";
// onofre.exe over the whole desk: a map with the agent, which is the visitor, in the middle. At one side the people, at the
// other the systems that it can only read, and below what is out of its reach. What can happen is in lib/onofre/story.ts
// (scripted: no model, no network); here is how it looks, and what travels over the lines.
import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { Button, Window } from "@niloodev/frog-ui";
import { prefersReduced } from "@/hooks/env";
import { inLanguage } from "@/lib/content/language";
import { answer, clock, initial, type Item, MAX_CALLS, type Node, type Phase, READS, type Read, reduce, route, type State, TOOLS } from "@/lib/onofre/story";
import type { SimText } from "@/lib/onofre/text";
import { type Point, travel, wire, wireId, WIRES } from "@/lib/onofre/wires";
import type { AppProps, AppVisual } from "./useDeskApp";

/** How long each step that happens by itself takes, in ms: time to see it travel and to read what it says. */
const STEP: Partial<Record<Phase, number>> = { reading: 900, calling: 1700, deciding: 3600, returned: 2600, approved: 2200, executing: 2200 };
/** The way itself is shorter than the step: what arrived stays there for a while. */
const WAY: Partial<Record<Phase, number>> = { reading: 800, calling: 1600, deciding: 900, returned: 1100, approved: 900, executing: 900 };
/** The bytes that go over a line, and the ms between one and the next. */
const BYTES = 14, GAP = 17;
/** The keys of the stage change screens, so here the ones that scroll are answered by the box they are pressed in. */
const SCROLL: Record<string, number> = { ArrowDown: 48, ArrowUp: -48, PageDown: 200, PageUp: -200 };
const LANE = ["db", "person", "worker", "channel"] as const;

function Head({ s, t }: { s: State; t: SimText }) {
  const list = useRef<HTMLOListElement>(null), n = s.head.length;
  useLayoutEffect(() => {
    list.current!.scrollTop = list.current!.scrollHeight;
  }, [n]);
  const written = (k: number) => t.drafts[s.proposals[s.head.slice(0, k).filter((i) => i.kind === "call" && i.back === "filed").length].menu ? "menu" : "clean"];
  const line = (i: Item, k: number): [string, string, string?] => {
    if (i.kind === "request") return [t.labels.request, t.ask];
    if (i.kind === "refusal") return [t.nodes.person.name, t.refusal, "no"];
    if (i.back === "result") return [t.tools[i.tool].name, t.results[i.tool as Read], "ok"];
    return i.back === "filed" ? [t.tools[i.tool].name, written(k), "ok"] : [t.tools[i.tool].name, t.backs[i.back], "no"];
  };
  return (
    <ol className="head" ref={list} aria-label={t.labels.head} tabIndex={0}>
      <li>
        <small>{t.rules.tag}</small>
        <span>{t.rules.text}</span>
      </li>
      {s.head.map((i, k) => {
        const [tag, text, kind] = line(i, k);
        return (
          <li key={k} className={"is-new" + (kind ? ` is-${kind}` : "")}>
            <small>{tag}</small>
            <span>{text}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Xray({ v, lang, on, onReady, onClose, onLeave }: AppProps<Extract<AppVisual, { kind: "sim" }>>) {
  const t = useMemo(() => inLanguage<SimText>(v, lang), [v, lang]);
  const { labels, nodes } = t;
  const [s, send] = useReducer(reduce, initial);
  const [lines, setLines] = useState<{ w: number; h: number; at: Map<string, Point[]> }>({ w: 1, h: 1, at: new Map() });
  const layer = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null), bytes = useRef<HTMLDivElement>(null), me = useRef<HTMLElement>(null);
  const way = useMemo(() => route(s), [s]);
  const { phase } = s, thinking = phase === "thinking", over = phase === "done" || phase === "stopped";
  const bad = phase === "returned" || (s.tool !== null && ["early", "unknown"].includes(answer(s, s.tool)));

  useEffect(onReady, [onReady]);
  useEffect(() => {
    if (on) layer.current?.focus({ preventScroll: true }); // the button that opened it is not there anymore
  }, [on]);
  useEffect(() => {
    const ms = STEP[phase];
    if (!on || !ms) return undefined;
    const timer = setTimeout(() => send("tick"), ms);
    return () => clearTimeout(timer);
  }, [on, phase]);
  useEffect(() => {
    if (!on) return undefined;
    const key = (e: globalThis.KeyboardEvent) => {
      const el = document.activeElement;
      if (e.key !== "Escape" || e.repeat || e.defaultPrevented || (el && el !== document.body && !layer.current?.contains(el))) return; // the bars have their own Esc
      onClose();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [on, onClose]);
  // A button that was used may be gone: whoever pressed it goes on from the box of the agent.
  useEffect(() => {
    if (on && document.activeElement === document.body) me.current?.focus({ preventScroll: true });
  }, [on, phase]);

  // The lines follow the boxes, wherever the size of the screen puts them.
  const draw = useCallback(() => {
    const el = map.current!, o = el.getBoundingClientRect();
    const box = (n: Node) => {
      const r = el.querySelector(`[data-node="${n}"]`)!.getBoundingClientRect();
      return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    };
    setLines({ w: o.width, h: o.height, at: new Map(WIRES.map((x) => [wireId(x), wire(box(x.a), box(x.b), x.from).map(([a, b]): Point => [Math.round(a), Math.round(b)])])) });
  }, []);
  useLayoutEffect(() => {
    const sized = new ResizeObserver(draw);
    sized.observe(map.current!);
    map.current!.querySelectorAll("[data-node]").forEach((e) => sized.observe(e));
    return () => sized.disconnect();
  }, [draw]);
  const at = useRef(lines.at);
  useLayoutEffect(() => {
    at.current = lines.at;
  }, [lines]);
  // What travels is a train of bytes. They go under the boxes, so what enters the code comes out at its other side; and they
  // come back in another color, because they bring something.
  useEffect(() => {
    const ms = WAY[phase];
    if (!on || !ms || !way.length || prefersReduced()) return undefined;
    const points = travel(way, at.current), half = way.length > 2 ? points.length / 2 : points.length;
    const color = (back: boolean) => `var(--frog-${bad && (back || phase === "returned") ? "danger" : back || phase === "approved" || phase === "executing" ? "green" : "amber"})`;
    const frames = points.map(({ at: [x, y], offset }, i) => ({ offset, opacity: 1, color: color(i >= half), transform: `translate(${x}px, ${y}px)` }));
    const runs = Array.from(bytes.current!.children, (e, i) => e.animate(frames, { duration: ms - BYTES * GAP, delay: i * GAP }));
    return () => runs.forEach((r) => r.cancel());
  }, [on, phase, way, bad]);

  const live = new Set(way.slice(1).flatMap((b, i) => [`${way[i]}-${b}`, `${b}-${way[i]}`]));
  const asked = (r: Read) => s.head.some((i) => i.kind === "call" && i.tool === r);
  const last = s.proposals[s.proposals.length - 1];
  const draft = last ? t.drafts[last.menu ? "menu" : "clean"] : null;

  const scroll = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!(e.key in SCROLL)) return;
    e.preventDefault();
    ((e.target as HTMLElement).closest(".head") ?? e.currentTarget).scrollBy({ top: SCROLL[e.key] });
  };
  const small = (n: Exclude<Node, "slack" | "me">, body?: ReactNode, lit?: boolean) => (
    <section data-node={n} className={`node node--${n}` + (lit ? " is-lit" : "")} aria-label={nodes[n].name}>
      <h3>{nodes[n].name}</h3>
      <p className="node__what">{nodes[n].what}</p>
      {body}
    </section>
  );
  const lane: Record<(typeof LANE)[number], ReactNode> = {
    db: s.proposals.length ? (
      <ol className="node__rows">
        {s.proposals.map((p, i) => (
          <li key={i} className={`is-${p.status}`}>
            #{17 + i} {t.states[p.status]}
          </li>
        ))}
      </ol>
    ) : (
      <p className="node__state">{labels.empty}</p>
    ),
    person: phase === "deciding" ? <p className="node__state is-busy">{labels.reading}</p> : last?.status === "rejected" ? <p className="node__state is-no">&ldquo;{t.refusal}&rdquo;</p> : last ? <p className="node__state is-ok">&ldquo;{t.approval}&rdquo;</p> : null,
    worker: <p className={"node__state" + (phase === "executing" || phase === "done" ? " is-ok" : "")}>{phase === "executing" || phase === "done" ? labels.working : labels.sleeping}</p>,
    channel: phase === "done" ? <p className="node__state is-ok">{draft}</p> : <p className="node__state">{labels.empty}</p>,
  };

  return (
    <div ref={layer} className={"xray" + (on ? " is-on" : "")} role="region" aria-label={v.file} tabIndex={-1} inert={!on || undefined} onKeyDown={scroll}>
      <div className="xray__top">
        <p className="xray__say" role="status">
          {s.say.map((k) => t.says[k]).join(" ")}
        </p>
        {over ? (
          <span className="xray__acts">
            {phase === "done" ? (
              <Button variant="primary" onClick={onLeave}>
                {labels.leave}
              </Button>
            ) : null}
            <Button variant={phase === "done" ? "outline" : "primary"} onClick={() => send("restart")}>
              {labels.again}
            </Button>
          </span>
        ) : (
          <span className="xray__clock">{clock(s)}</span>
        )}
      </div>
      <div className="xmap" ref={map}>
        <svg className="xmap__wires" width={lines.w} height={lines.h} aria-hidden="true">
          {WIRES.map((x) => {
            const id = wireId(x), lit = live.has(id);
            return id === "person-me" && !lit ? null : <polyline key={id} points={lines.at.get(id)?.join(" ")} className={lit ? (bad ? "is-bad" : "is-lit") : ""} />;
          })}
        </svg>
        <div className="xmap__bytes" ref={bytes} aria-hidden="true">
          {Array.from({ length: BYTES }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <section data-node="slack" className={"node node--slack" + (phase === "start" ? " is-lit" : "")} aria-label={nodes.slack.name}>
          <h3>{nodes.slack.name}</h3>
          <p className="node__what">{nodes.slack.what}</p>
          <div className="slack">
            <p>
              <b>{labels.team}</b> <small>17:40</small>
              <span>{t.ask}</span>
            </p>
            {phase === "done" ? (
              <p>
                <b>{labels.team}</b> <small>17:59</small>
                <span>{t.thanks}</span>
              </p>
            ) : null}
          </div>
          {phase === "start" ? <p className="slack__new is-busy">{labels.unread}</p> : null}
        </section>
        <section ref={me} data-node="me" className="xme" aria-label={nodes.me.name} tabIndex={-1}>
          <Window title={nodes.me.name} active flush titlebarProps={{ dots: false, flush: true }}>
            <div className={"xme__body" + (phase === "done" ? " is-done" : "")}>
              <div className="xme__head">
                <h3>{labels.head}</h3>
                <Head s={s} t={t} />
              </div>
              <div className="xme__do">
                {phase === "start" || phase === "reading" ? (
                  <Button variant="primary" loading={phase === "reading"} onClick={() => send("read")}>
                    {labels.read}
                  </Button>
                ) : phase === "done" ? (
                  <>
                    <h3>{labels.yourself}</h3>
                    <pre>
                      <code>{t.loop}</code>
                    </pre>
                  </>
                ) : (
                  <>
                    <h3>{labels.tools}</h3>
                    {TOOLS.map((tool) => (
                      <button key={tool} type="button" className={`tool tool--${tool}` + (s.tool === tool ? " is-on" : "")} aria-disabled={!thinking || undefined} onClick={() => send({ use: tool })}>
                        <code>{t.tools[tool].name}</code>
                        <small>{t.tools[tool].what}</small>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>
          </Window>
        </section>
        {small(
          "code",
          <div className="calls">
            <p className={"calls__run" + (s.tool ? " is-busy" : "")}>&gt; {s.tool ? t.tools[s.tool].name : ""}</p>
            <span className="calls__pips" aria-hidden="true">
              {Array.from({ length: MAX_CALLS }, (_, i) => (
                <i key={i} className={i < s.used ? "is-used" : ""} />
              ))}
            </span>
            {s.used}/{MAX_CALLS} {labels.calls}
          </div>,
          phase === "calling",
        )}
        <div className="xmap__reads" role="group" aria-label={t.zones.outside}>
          <p className="xmap__zone">{t.zones.outside}</p>
          {READS.map((r) => (
            <div key={r}>{small(r, s.tool === r ? <p className="node__state is-busy">{labels.asking}</p> : asked(r) ? <p className="node__state is-ok">{labels.asked}</p> : null, s.tool === r)}</div>
          ))}
        </div>
        <div className="xmap__lane" role="group" aria-label={t.zones.beyond}>
          <p className="xmap__zone">{t.zones.beyond}</p>
          {LANE.map((n) => (
            <div key={n}>{small(n, lane[n], way.includes(n) || (n === "channel" && phase === "done"))}</div>
          ))}
        </div>
      </div>
      <p className="xray__note">{t.note}</p>
    </div>
  );
}
