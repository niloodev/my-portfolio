// Visuals of the cases and projects (design/VISUALS-STUDY.md): every figure comes from the copy.
// Ported from design/prototype/app.js (Flow, Report, Meters, Split, Bars, Trajectory).
import Image from "next/image";
import { Fragment } from "react";
import { BarChart, Button, ChevronRightIcon, ProgressBar, Terminal, Timeline, TimelineItem, UserIcon, VisuallyHidden } from "@niloodev/frog-ui";
import { inline } from "@/components/content/Blocks";
import type { ArticleLink } from "@/components/desktop/data";
import { Explorer } from "@/components/visuals/Explorer";
import type { FlowNode, ReportRow, Section, SplitData, T, Ui, Visual } from "@/lib/content/types";
import { plain } from "@/lib/markdown";
import { formatDate, type Lang } from "@/lib/site";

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

/** A recorded terminal session: the print of a project that has no screen. Like a print, it says its version and its day. */
export function Session({ v, lang, ui }: { v: Extract<Visual, { kind: "session" }>; lang: Lang; ui: Ui }) {
  return (
    <figure className="session">
      <div lang="en">
        <Terminal className="session__log" lines={v.lines.map((l, i) => ({ id: i, kind: l.kind, content: l.text }))} prompt=">" label={v.file} />
      </div>
      <figcaption className="vis__caption">
        {L(v.caption, lang)}
        <span className="session__meta">
          <span>{v.version}</span>{" "}
          <span>
            {ui.captured} <time dateTime={v.captured}>{formatDate(v.captured, lang)}</time>
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Lines of text that one tick of the ladder stands for. */
const TICK = 10;
/** The code has no ceiling: its ticks fill the column and fade out. */
const OPEN_TICKS = 32;
/** What the agent reads, from the first file to the code: each step goes further in, and the ticks of a file are the most lines it may have. */
export function Ladder({ v, lang }: { v: Extract<Visual, { kind: "ladder" }>; lang: Lang }) {
  return (
    <figure className="ladder">
      <ol className="ladder__steps">
        {v.rungs.map((r, i) => (
          <li key={i} className={"ladder__rung" + (r.lit ? " is-lit" : "") + (r.cap ? "" : " is-open") + (i && v.rungs[i - 1].step === r.step ? " is-sibling" : "")} style={{ ["--n" as string]: r.step }}>
            <strong className="ladder__label">{L(r.label, lang)}</strong>
            <span className="ladder__sub">{L(r.sub, lang)}</span>
            <span className="ladder__size">
              <span className="ladder__ticks" aria-hidden="true">
                {Array.from({ length: r.cap ? Math.round(r.cap / TICK) : OPEN_TICKS }, (_, j) => (
                  <i key={j} />
                ))}
              </span>
              {r.cap ? <span className="ladder__cap">{L(v.unit, lang).replace("{n}", String(r.cap))}</span> : null}
            </span>
            <span className="ladder__when">{L(r.when, lang)}</span>
          </li>
        ))}
      </ol>
      {v.caption ? <figcaption className="vis__caption">{L(v.caption, lang)}</figcaption> : null}
    </figure>
  );
}

/** An upgrade as a map of blocks, one per file of the project, and what happens to each group. Only the files a person decides on are lit. */
export function Plan({ v, lang }: { v: Extract<Visual, { kind: "plan" }>; lang: Lang }) {
  return (
    <figure className="plan">
      <p className="vis__lead">{L(v.lead, lang)}</p>
      <div className="plan__map" aria-hidden="true">
        {v.rows.flatMap((r) => Array.from({ length: r.count }, (_, i) => <i key={`${r.action}${i}`} className={"plan__block is-" + r.action + (r.lit ? " is-lit" : "")} />))}
      </div>
      <ul className="plan__rows" role="list">
        {v.rows.map((r) => (
          <li key={r.action} className={"plan__row" + (r.lit ? " is-lit" : "")}>
            <span className={"plan__block is-" + r.action + (r.lit ? " is-lit" : "")} aria-hidden="true" />
            <span className="plan__what">
              <strong className="plan__action">
                <span lang="en">{r.action}</span> {r.lit ? <UserIcon size={14} className="flow__icon" /> : null}
              </strong>
              <span className="plan__text">{L(r.text, lang)}</span>
              {r.files ? <span className="plan__files">{r.files.join(", ")}</span> : null}
            </span>
            <span className="plan__count">{r.count}</span>
          </li>
        ))}
      </ul>
      {v.caption ? <figcaption className="vis__caption">{L(v.caption, lang)}</figcaption> : null}
    </figure>
  );
}

/** Who does each step of a stage: two lanes and one line of time between them. What happens at the same time sits side by side. */
export function Lanes({ v, lang }: { v: Extract<Visual, { kind: "lanes" }>; lang: Lang }) {
  return (
    <figure className="lanes">
      <div className="lanes__heads" aria-hidden="true">
        {v.lanes.map((l, i) => (
          <span key={i}>{L(l, lang)}</span>
        ))}
      </div>
      <ol className="lanes__steps">
        {v.steps.map((s, i) => (
          <li key={i} className={"lanes__step" + (s.who ? " is-right" : "")}>
            <div className={"flow__box" + (s.gate ? " is-gate" : "")}>
              <strong className="flow__label">
                <VisuallyHidden>{L(v.lanes[s.who], lang)}: </VisuallyHidden>
                {s.who === 0 ? <UserIcon size={14} className="flow__icon" /> : null}
                {L(s.label, lang)}
              </strong>
              {s.sub ? <span className="flow__sub">{L(s.sub, lang)}</span> : null}
              {s.fan ? (
                <ul className="lanes__fan" role="list">
                  {s.fan.map((f, j) => (
                    <li key={j}>{L(f, lang)}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {v.caption ? <figcaption className="vis__caption">{L(v.caption, lang)}</figcaption> : null}
    </figure>
  );
}

/** The article about this project, in its own words: title, summary and the way in. */
export function ArticleCard({ a, ui }: { a: ArticleLink; ui: Ui }) {
  return (
    <div className="artcard">
      {a.cover ? (
        // The pixel art keeps whole pixels, as at the top of the article.
        <div className={"artcard__cover" + (a.cover.art ? " artcard__cover--art" : "")} style={a.cover.art ? { ["--art" as string]: `${a.cover.width / 4}px`, ["--ratio" as string]: a.cover.height / a.cover.width } : undefined}>
          <Image unoptimized={a.cover.art} src={a.cover.src} width={a.cover.width} height={a.cover.height} alt={a.cover.alt} sizes="(max-width: 700px) 100vw, 40vw" />
        </div>
      ) : null}
      <div className="artcard__text">
        <p className="artcard__title">{a.title}</p>
        <p className="artcard__dek">{a.dek}</p>
        <p className="artcard__meta">
          <time dateTime={a.published.iso}>{a.published.text}</time> · <span>{a.minutes} {ui.minRead}</span>
        </p>
        <Button variant="primary" href={a.href}>
          {ui.readArticle} <ChevronRightIcon size={14} />
        </Button>
      </div>
    </div>
  );
}

/** The body of a visual's window. */
export function VisualBody({ v, s, article, lang, ui }: { article?: ArticleLink | null; v: Visual; /** Only a timeline reads it. */ s?: Section; lang: Lang; ui: Ui }) {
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
      return s ? <Trajectory s={s} nt={ui.newTab} /> : null;
    case "session":
      return <Session v={v} lang={lang} ui={ui} />;
    case "ladder":
      return <Ladder v={v} lang={lang} />;
    case "lanes":
      return <Lanes v={v} lang={lang} />;
    case "tree":
      return <Explorer v={v} lang={lang} />;
    case "article":
      return article ? <ArticleCard a={article} ui={ui} /> : null;
    case "plan":
      return <Plan v={v} lang={lang} />;
    case "sim":
    case "scene":
      return null; // windows of their own (Sim.tsx, Scene.tsx)
  }
}
