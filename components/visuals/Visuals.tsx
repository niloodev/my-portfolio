// Visuals of the cases and projects (design/VISUALS-STUDY.md): every figure comes from the copy.
// Ported from design/prototype/app.js (Flow, Report, Meters, Split, Bars, Trajectory).
import { Fragment } from "react";
import { BarChart, ChevronRightIcon, ProgressBar, Timeline, TimelineItem, UserIcon } from "@niloodev/frog-ui";
import { inline } from "@/components/content/Blocks";
import type { FlowNode, ReportRow, Section, SplitData, T, Ui, Visual } from "@/lib/content/types";
import { plain } from "@/lib/markdown";
import type { Lang } from "@/lib/site";

const L = (x: T | undefined, lang: Lang) => (x ? x[lang] ?? x.en : "");

function FlowBox({ n, lang }: { n: FlowNode; lang: Lang }) {
  return (
    <div className={"flow__box" + (n.gate ? " is-gate" : "")}>
      <strong className="flow__label">
        {n.gate ? <UserIcon size={14} className="flow__icon" /> : null}
        {L(n.label, lang)}
      </strong>
      {n.sub ? <span className="flow__sub">{L(n.sub, lang)}</span> : null}
    </div>
  );
}

/** A drawn flow: boxes joined by the package chevron; the human or deciding step (the gate) is lit. */
export function Flow({ v, lang }: { v: Extract<Visual, { kind: "flow" }>; lang: Lang }) {
  return (
    <figure className={"flow" + (v.nodes.length >= 5 ? " flow--many" : "")}>
      <ol className="flow__steps">
        {v.nodes.map((n, i) => (
          <li key={i} className="flow__step">
            {i > 0 ? (
              <span className="flow__link" aria-hidden="true">
                <ChevronRightIcon size={16} />
              </span>
            ) : null}
            {n.fork ? (
              <ul className="flow__fork">
                {n.fork.map((x, j) => (
                  <li key={j}>
                    <FlowBox n={x} lang={lang} />
                  </li>
                ))}
              </ul>
            ) : (
              <FlowBox n={n} lang={lang} />
            )}
          </li>
        ))}
      </ol>
      {v.caption ? <figcaption className="vis__caption">{L(v.caption, lang)}</figcaption> : null}
    </figure>
  );
}

/** Numbers read as a file, not a dashboard: one row each, a dotted leader, the value at the right; one lit. */
export function Report({ rows, lang }: { rows: ReportRow[]; lang: Lang }) {
  return (
    <dl className="report">
      {rows.map((r, i) => (
        <div key={i} className={"report__row" + (r.lit ? " is-lit" : "")}>
          <dt className="report__label">{L(r.label, lang)}</dt>
          <span className="report__dots" aria-hidden="true"></span>
          <dd className="report__value">{L(r.value, lang)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Same-scale ratios (before and after, against a budget): one meter per row, the point lit. */
export function Meters({ v, lang }: { v: Extract<Visual, { kind: "meters" }>; lang: Lang }) {
  const anyLit = v.items.some((x) => x.lit);
  return (
    <div className="meters">
      {v.items.map((it, i) => (
        <div key={i} className={"meters__row" + (!it.lit && anyLit ? " is-dim" : "")}>
          <ProgressBar
            value={it.value}
            max={it.max}
            label={L(it.label, lang)}
            valueText={L(it.text, lang)}
            size="md"
            tone={!it.lit && anyLit ? "neutral" : undefined}
          />
        </div>
      ))}
    </div>
  );
}

// Steps of the accent, strongest first (a single hue: the parts are one whole, not rival series).
const shade = (i: number, n: number) => `${Math.round(100 - (i * 64) / Math.max(1, n - 1))}%`;
/** One whole in a few parts: a segmented bar with the amount on each block and a legend of names. */
export function Split({ v, lang }: { v: SplitData; lang: Lang }) {
  const total = v.parts.reduce((a, p) => a + p.value, 0);
  return (
    <figure className="split">
      <figcaption className="split__total">{L(v.label, lang)}</figcaption>
      <div className="split__bar" aria-hidden="true">
        {v.parts.map((p, i) => (
          <span key={i} className="split__part" style={{ flexGrow: p.value, ["--k" as string]: shade(i, v.parts.length) }}>
            {p.value / total >= 0.08 ? p.value : ""}
          </span>
        ))}
      </div>
      <ul className="split__legend">
        {v.parts.map((p, i) => (
          <li key={i}>
            <span className="split__key" style={{ ["--k" as string]: shade(i, v.parts.length) }} aria-hidden="true"></span>
            <strong>{p.value}</strong> {L(p.label, lang)}
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function Bars({ v, lang, ui }: { v: Extract<Visual, { kind: "bars" }>; lang: Lang; ui: Ui }) {
  return (
    <figure className="bars">
      <p className="vis__lead">{L(v.title, lang)}</p>
      <BarChart
        title={L(v.title, lang)}
        hideTitle
        direction="row"
        showValues
        categories={v.categories.map((c) => L(c, lang))}
        series={[{ label: L(v.title, lang), values: v.values }]}
        formatValue={(x: number) => `${String(x).replace(".", lang === "pt" ? "," : ".")} MB`}
        labels={{ showTable: ui.showTable, showChart: ui.showChart }}
      />
      {v.caption ? <figcaption className="vis__caption">{L(v.caption, lang)}</figcaption> : null}
    </figure>
  );
}

/** The trajectory from the copy itself: each paragraph's bold lead-in is a stop on the timeline. */
export function Trajectory({ s, nt }: { s: Section; nt?: string }) {
  const leads = s.blocks
    .flatMap((b) => (b.t === "p" ? [b.text] : b.t === "ul" ? b.items : []))
    .filter((x) => /^\*\*[^*]+\*\*/.test(x));
  const stops = leads.map((text) => {
    const m = text.match(/^\*\*([^:*]+):\s*([^*]+?)\.?\*\*/);
    if (m) return { when: m[1], what: m[2] };
    const lead = text.match(/^\*\*([^*]+)\*\*/);
    return { when: lead ? plain(lead[1]) : "", what: "" };
  });
  return (
    <Timeline className="trajectory">
      {stops.map((x, i) => (
        <TimelineItem key={i}>
          <span className="trajectory__when">{x.when}</span>
          <span className="trajectory__what">{inline(x.what, `tl${i}`, nt)}</span>
        </TimelineItem>
      ))}
    </Timeline>
  );
}

/** The body of a visual's window. */
export function VisualBody({ v, s, lang, ui }: { v: Visual; s: Section; lang: Lang; ui: Ui }) {
  switch (v.kind) {
    case "flow":
      return <Flow v={v} lang={lang} />;
    case "report":
      return (
        <>
          <Report rows={v.rows} lang={lang} />
          {v.caption ? <p className="vis__caption">{L(v.caption, lang)}</p> : null}
        </>
      );
    case "meters":
      return (
        <>
          {v.caption ? <p className="vis__lead">{L(v.caption, lang)}</p> : null}
          <Meters v={v} lang={lang} />
          {v.split ? <Split v={v.split} lang={lang} /> : null}
        </>
      );
    case "split":
      return (
        <Fragment>
          <Split v={v} lang={lang} />
          {v.rows ? <Report rows={v.rows} lang={lang} /> : null}
          {v.caption ? <p className="vis__caption">{L(v.caption, lang)}</p> : null}
        </Fragment>
      );
    case "bars":
      return <Bars v={v} lang={lang} ui={ui} />;
    case "timeline":
      return <Trajectory s={s} nt={ui.newTab} />;
    case "sim":
      return null; // a window of its own (Sim.tsx): its buttons live in the footer
  }
}
