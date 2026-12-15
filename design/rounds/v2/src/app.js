// niloo.dev prototype v2: "the career as a git log", now a live terminal.
// React 19 + @niloodev/frog-ui from esm.sh, htm instead of JSX, no build step.
// Text comes only from content.json (built from career-kb by build-content.mjs).
// v2 applies design/critiques/v1-*.md and the feedback "gray and dead": terminal on every screen.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";
import {
  Avatar, Button, Card, DescriptionList, GridBackground, Heading, Link, List,
  ProgressBar, Reveal, Scanlines, Terminal, TypingText, WindowDots,
} from "@niloodev/frog-ui";

const html = htm.bind(React.createElement);
const params = new URLSearchParams(location.search);
const ROUTE = params.get("p") || "/";
const ACCENT = /^#[0-9a-f]{6}$/i.test(params.get("accent") || "") ? params.get("accent") : null; // null = frog-ui green
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
let REDUCED = reducedQuery.matches;
reducedQuery.addEventListener?.("change", (e) => { REDUCED = e.matches; });

// Interface strings (chrome, not copy): sentence case, short. Reviewed in design/critiques.
const UI = {
  en: { work: "Work", projects: "Projects", about: "About", other: "PT", otherLabel: "Ler em português", next: "next commit", more: "more in this commit", end: "(END)", screens: "Commits on this page", author: "Author", date: "Date", since: "since 2019, São Paulo, Brazil", goNext: "Go to the next commit", skip: "Skip to content", top: "top" },
  pt: { work: "Cases", projects: "Projetos", about: "Sobre", other: "EN", otherLabel: "Read in English", next: "próximo commit", more: "mais neste commit", end: "(END)", screens: "Commits nesta página", author: "Autor", date: "Data", since: "desde 2019, São Paulo, Brasil", goNext: "Ir para o próximo commit", skip: "Pular para o conteúdo", top: "topo" },
};

// ---------------------------------------------------------------- helpers
const hash7 = (s) => {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};
const unPt = (slug) => slug.replace(/^\/pt(?=\/|$)/, "") || "/";
const href = (url) => {
  if (url.startsWith("/")) {
    const [path, anchor] = url.split("#");
    return `?p=${encodeURIComponent(path || "/")}${ACCENT ? `&accent=${encodeURIComponent(ACCENT)}` : ""}${anchor ? `#${anchor}` : ""}`;
  }
  return url;
};
const isExternal = (url) => /^https?:/.test(url) && !/niloo\.dev/.test(url);
const stripEmoji = (s) => s.replace(/\p{Extended_Pictographic}️?/gu, "").trim();
const cssPx = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

// Inline markdown: **bold**, [link](url), `code`.
function inline(text, key = "i") {
  const out = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g;
  let last = 0, m, n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) out.push(html`<strong key=${k}>${inline(m[1], k)}</strong>`);
    else if (m[2] !== undefined) out.push(html`<${Link} key=${k} href=${href(m[3])} external=${isExternal(m[3])}>${inline(m[2], k)}<//>`);
    else out.push(html`<code key=${k}>${m[4]}</code>`);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
const links = (text) => [...text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => ({ label: m[1], url: m[2] }));
const isActionRow = (text) => {
  const l = links(text);
  return l.length >= 2 && text.replace(/\[[^\]]+\]\([^)]+\)/g, "").replace(/[·\s]/g, "").replace(/\p{Extended_Pictographic}/gu, "").length === 0;
};
// "**By:** X · **Company:** Y · ..." (case/project meta) becomes a commit header.
const metaFields = (text) => {
  const parts = text.split(/\s·\s(?=\*\*)/);
  if (parts.length < 3 || !parts.every((p) => /^\*\*[^*]+:\*\*/.test(p))) return null;
  return parts.map((p) => { const m = p.match(/^\*\*([^*]+):\*\*\s*(.*)$/); return { label: m[1], value: m[2] }; });
};
// "- **Name:** value" lists (Quick facts) become a description list.
const factItems = (items) => items.every((it) => /^\*\*[^*]+:\*\*/.test(it))
  ? items.map((it) => { const m = it.match(/^\*\*([^*]+):\*\*\s*(.*)$/s); return { label: m[1], value: m[2] }; })
  : null;

// ---------------------------------------------------------------- blocks
function Actions({ text }) {
  const all = links(text);
  const internal = all.filter((l) => l.url.startsWith("/"));
  const rest = all.filter((l) => !l.url.startsWith("/"));
  return html`<div className="actions">
    ${internal.map((l, i) => html`<${Button} key=${l.url} href=${href(l.url)} variant=${i === 0 ? "primary" : "outline"}>${stripEmoji(l.label)}<//>`)}
    <span className="actions__links">${rest.map((l, i) => html`<${React.Fragment} key=${l.url}>${i ? " · " : ""}<${Link} href=${href(l.url)} external=${isExternal(l.url)}>${stripEmoji(l.label)}<//><//>`)}</span>
  </div>`;
}

function Paragraph({ text, k }) {
  if (isActionRow(text)) return html`<${Actions} text=${text} />`;
  const meta = metaFields(text);
  if (meta) {
    return html`<${Card} className="show">
      <${DescriptionList} direction="row" columns=${2} items=${meta.map((f, i) => ({ id: i, label: f.label, value: inline(f.value, `${k}-${i}`) }))} />
    <//>`;
  }
  const lines = text.split("\n");
  return html`<p className="p">${lines.map((l, i) => html`<${React.Fragment} key=${i}>${i ? html`<br />` : null}${inline(l, `${k}-${i}`)}<//>`)}</p>`;
}

function Quote({ lines, k }) {
  const body = lines.filter((l) => !/^\*\*/.test(l) && l.trim());
  const who = lines.find((l) => /^\*\*/.test(l)) || "";
  return html`<figure className="review">
    <blockquote>${body.map((l, i) => html`<p key=${i}>${inline(l, `${k}-${i}`)}</p>`)}</blockquote>
    ${who && html`<figcaption><span className="review__trailer" aria-hidden="true">Reviewed-by: </span>${inline(who, `${k}-w`)}</figcaption>`}
  </figure>`;
}

function Table({ head, rows, k }) {
  if (head.length === 2) {
    return html`<${DescriptionList} direction="row" divided=${true} className="dl-table"
      items=${rows.map((r, i) => ({ id: i, label: inline(r[0], `${k}-${i}a`), value: inline(r[1], `${k}-${i}b`) }))} />`;
  }
  return html`<div className="table-wrap"><table className="table">
    <thead><tr>${head.map((h, i) => html`<th key=${i} scope="col">${inline(h, `${k}-h${i}`)}</th>`)}</tr></thead>
    <tbody>${rows.map((r, i) => html`<tr key=${i}>${r.map((c, j) => j === 0 ? html`<th key=${j} scope="row">${inline(c, `${k}-${i}-${j}`)}</th>` : html`<td key=${j}>${inline(c, `${k}-${i}-${j}`)}</td>`)}</tr>`)}</tbody>
  </table></div>`;
}

function Blocks({ blocks, k = "b" }) {
  const out = [];
  let entryN = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], key = `${k}${i}`;
    if (b.t === "h3") {
      const next = blocks[i + 1];
      const titleLink = links(b.text)[0];
      if (next && next.t === "p" && titleLink) {
        const [desc, ...meta] = next.text.split("\n");
        const lead = entryN++ < 2;
        out.push(html`<article key=${key} className=${"entry" + (lead ? " entry--lead" : "")}>
          <span className="entry__hash" aria-hidden="true">${hash7(unPt(titleLink.url))}</span>
          <div className="entry__main">
            <h3 className="entry__title">${inline(b.text, key)}</h3>
            <p className="p">${inline(desc, `${key}d`)}</p>
            ${meta.length ? html`<p className="entry__meta">${inline(meta.join(" "), `${key}m`)}</p>` : null}
          </div>
        </article>`);
        i++;
        continue;
      }
      out.push(html`<h3 key=${key} className="h3">${inline(b.text, key)}</h3>`);
    } else if (b.t === "p") out.push(html`<${Paragraph} key=${key} k=${key} text=${b.text} />`);
    else if (b.t === "ul") {
      const facts = factItems(b.items);
      if (facts) out.push(html`<${Card} key=${key} className="show"><${DescriptionList} direction="row" items=${facts.map((f, j) => ({ id: j, label: f.label, value: inline(f.value, `${key}-${j}`) }))} /><//>`);
      else out.push(html`<${List} key=${key} className="list" marker="caret" items=${b.items.map((it, j) => ({ id: j, content: it.split("\n").map((l, x) => html`<${React.Fragment} key=${x}>${x ? html`<br />` : null}${inline(l, `${key}-${j}-${x}`)}<//>`) }))} />`);
    } else if (b.t === "quote") out.push(html`<${Quote} key=${key} k=${key} lines=${b.lines} />`);
    else if (b.t === "table") out.push(html`<${Table} key=${key} k=${key} head=${b.head} rows=${b.rows} />`);
  }
  return out;
}

// ---------------------------------------------------------------- screens
// The prompt that "runs" each screen: typed when the screen turns on. Decoration.
function Prompt({ path, cmd, run }) {
  const text = `${path}$ ${cmd}`;
  return html`<div className="prompt" aria-hidden="true">
    ${REDUCED || !run ? html`<span>${text}</span>` : html`<${TypingText} key=${run} text=${text} speed=${14} chunk=${2} delay=${120} cursor=${false} />`}
  </div>`;
}

function CommitHeader({ sha, head, date, ui }) {
  return html`<div className="commit" aria-hidden="true">
    <div><span className="commit__sha">commit ${sha}</span>${head ? html` (<span className="commit__head">HEAD</span> -> <span className="commit__ref">main</span>)` : null}</div>
    <div>${ui.author}: Ezequiel Nilo (niloodev)</div>
    ${date && html`<div>${ui.date}:${"   "}${date}</div>`}
  </div>`;
}

function Hero({ page, home, ui, sha, date, oneline }) {
  const m = page.h1.match(/^(.*?) \((.*?)\), (.*)$/);
  const isAbout = /\/about$/.test(page.slug);
  return html`<header className=${"hero" + (home ? " hero--home" : "")}>
    <${CommitHeader} sha=${sha} head=${home} date=${date} ui=${ui} />
    <div className="hero__title">
      ${isAbout && html`<${Avatar} name="Ezequiel Nilo (niloodev)" src="assets/ezequiel-nilo-avatar.webp" size="xl" />`}
      ${m
        ? html`<${Heading} level=${1} color="accent" glow=${true} cursor=${true} className="h1 h1--split" tabIndex="-1">
            <span className="h1__name">${m[1]}</span><span className="h1__handle"> (${m[2]})</span><span className="h1__comma">,</span> <br /><span className="h1__role">${m[3]}</span>
          <//>`
        : html`<${Heading} level=${1} size="lg" className="h1" tabIndex="-1">${page.h1}<//>`}
    </div>
    <div className="hero__body"><${Blocks} blocks=${page.intro} k="intro" /></div>
    ${oneline && html`<${Terminal} className="oneline" label="git log --oneline -3" prompt="$"
      lines=${[{ id: "c", kind: "command", content: "git log --oneline -3" },
        ...oneline.map((e) => ({ id: e.url, kind: "output", content: html`<span className="oneline__row"><span className="oneline__sha">${hash7(unPt(e.url))}</span> <${Link} href=${href(e.url)}>${e.label}<//></span>` }))]} />`}
  </header>`;
}

function Screen({ title, id, sha, path, active, phase, run, children }) {
  const on = active && phase === "on";
  return html`<section id=${id} className="screen" aria-labelledby=${`${id}-h`}>
    <${Prompt} path=${path} cmd=${`git show ${sha}`} run=${on ? run : 0} />
    <${Reveal} effect="glitch" shown=${REDUCED || on} repeat=${true} delay=${REDUCED ? 0 : 160}>
      <${Heading} level=${2} size="lg" className="h2" id=${`${id}-h`} tabIndex="-1">${title}<//>
    <//>
    <div className="screen__content">${children}</div>
  </section>`;
}

// ---------------------------------------------------------------- stage
// Contract: design/STAGE.md; motion fixes from design/critiques/v1-motion.md.
function useStage(ids) {
  const count = ids.length;
  const track = useRef(null);
  const inners = useRef([]);
  const geo = useRef({ starts: [], overs: [], usable: 0, top: 0 });
  const lastT = useRef([]);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState("on");
  const [leaving, setLeaving] = useState(-1);
  const [switches, setSwitches] = useState(0);
  const [left, setLeft] = useState(0);
  const activeRef = useRef(0), shownRef = useRef(0), phaseRef = useRef("on"), timer = useRef(0), first = useRef(true), pendingFocus = useRef(-1), raf = useRef(0);

  const focusScreen = (i) => document.querySelectorAll(".screen")[i]?.querySelector("h2, h1")?.focus({ preventScroll: true });

  const measure = useCallback(() => {
    const g = geo.current;
    const keep = g.starts.length ? scrollY - g.top - g.starts[activeRef.current] : null;
    const vh = innerHeight;
    const usable = vh - cssPx("--bar") - cssPx("--foot");
    let cursor = 0;
    const starts = [], overs = [];
    for (let i = 0; i < count; i++) {
      const el = inners.current[i];
      const over = el ? Math.max(0, el.scrollHeight - usable) : 0;
      starts.push(cursor); overs.push(over);
      cursor += Math.round(usable * 0.7) + over;
    }
    if (track.current) track.current.style.height = `${cursor + vh}px`;
    const top = track.current ? track.current.getBoundingClientRect().top + scrollY : 0;
    geo.current = { starts, overs, usable, top };
    if (keep != null && !first.current) scrollTo({ top: top + starts[activeRef.current] + keep, behavior: "auto" });
  }, [count]);

  const setPh = (p) => { phaseRef.current = p; setPhase(p); };

  const commit = (idx) => {
    activeRef.current = idx;
    history.replaceState(null, "", `${location.search}#${ids[idx]}`);
    clearTimeout(timer.current);
    if (REDUCED || first.current) {
      shownRef.current = idx; setActive(idx); setPh("on"); setLeaving(-1);
      return;
    }
    setLeaving(shownRef.current); setPh("off"); setSwitches((n) => n + 1);
    timer.current = setTimeout(() => {
      shownRef.current = activeRef.current;
      setActive(activeRef.current); setLeaving(-1); setPh("on");
    }, 140 + 70);
  };

  const update = useCallback(() => {
    raf.current = 0;
    const { starts, overs, usable, top } = geo.current;
    if (!starts.length) return;
    const y = Math.max(0, scrollY - top);
    const lead = usable * 0.2, guard = Math.max(24, usable * 0.04);
    let raw = 0;
    for (let i = 0; i < starts.length; i++) if (y >= starts[i] - lead) raw = i;
    let idx = activeRef.current;
    if (first.current) idx = raw;
    else if (raw > idx && y >= starts[raw] - lead + guard) idx = raw;
    else if (raw < idx && y <= starts[idx] - lead - guard) idx = raw;
    inners.current.forEach((el, i) => {
      if (!el) return;
      const t = i === idx ? Math.min(overs[i], Math.max(0, y - starts[i])) : i < idx ? overs[i] : 0;
      if (lastT.current[i] !== t) { lastT.current[i] = t; el.style.transform = `translateY(${-t}px)`; }
    });
    setLeft(Math.round(Math.max(0, overs[idx] - Math.max(0, y - starts[idx]))));
    if (idx !== activeRef.current || first.current) commit(idx);
    first.current = false;
  }, []);

  const goTo = useCallback((i, smooth = true, focus = true, toEnd = false) => {
    const { starts, overs, top } = geo.current;
    if (i < 0 || i >= starts.length) return;
    scrollTo({ top: top + starts[i] + (toEnd ? overs[i] : 0) + 1, behavior: smooth && !REDUCED ? "smooth" : "auto" });
    if (!focus) return;
    if (i === shownRef.current && phaseRef.current === "on") focusScreen(i); else pendingFocus.current = i;
  }, []);

  useEffect(() => {
    if (phase === "on" && pendingFocus.current === active) { pendingFocus.current = -1; focusScreen(active); }
  }, [active, phase]);

  useLayoutEffect(() => {
    measure();
    const hashIdx = ids.findIndex((id) => `#${id}` === location.hash);
    if (hashIdx > 0) scrollTo({ top: geo.current.top + geo.current.starts[hashIdx] + 1, behavior: "auto" });
    update();
    const onScroll = () => { if (!raf.current) raf.current = requestAnimationFrame(update); };
    const onResize = () => { measure(); update(); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); clearTimeout(timer.current); cancelAnimationFrame(raf.current); };
  }, [measure, update]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = document.activeElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName || "")) return;
      if (e.key === " " && el?.closest("a, button, summary, [role=button], [contenteditable]")) return;
      const { starts, overs, usable, top } = geo.current;
      const i = activeRef.current;
      const y = scrollY - top;
      const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (down) {
        e.preventDefault();
        const rest = starts[i] + overs[i] - y;
        if (rest > 8) scrollTo({ top: scrollY + Math.min(rest, usable * 0.8), behavior: REDUCED ? "auto" : "smooth" });
        else goTo(i + 1);
      } else if (up) {
        e.preventDefault();
        const done = y - starts[i];
        if (done > 8 && overs[i] > 0) scrollTo({ top: scrollY - Math.min(done, usable * 0.8), behavior: REDUCED ? "auto" : "smooth" });
        else goTo(i - 1, true, true, true);
      } else if (e.key === "Home") { e.preventDefault(); goTo(0, false); }
      else if (e.key === "End") { e.preventDefault(); goTo(starts.length - 1, false); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [goTo]);

  // Tab into a screen that is not on: bring that screen on (STAGE.md: focus never sits on a hidden screen).
  const onFocusSlot = (i) => (e) => {
    if (i === activeRef.current) return;
    const { starts, top } = geo.current;
    scrollTo({ top: top + starts[i] + 1, behavior: "auto" });
    requestAnimationFrame(() => e.target.scrollIntoView?.({ block: "nearest" }));
  };

  return { track, inners, active, phase, leaving, switches, left, goTo, onFocusSlot };
}

// ---------------------------------------------------------------- page
const MERGE = new Set(["stack", "related", "relacionados"]);

function Page({ content }) {
  const page = content.pages[ROUTE] || content.pages["/"];
  const lang = page.lang;
  const ui = UI[lang];
  const home = page.slug === "/" || page.slug === "/pt";
  const inner = !home && !/\/about$/.test(page.slug) && !/^\/(pt\/)?(work|projects)$/.test(page.slug);
  const base = lang === "pt" ? "/pt" : "";
  const mirror = lang === "pt" ? unPt(page.slug) : page.slug === "/" ? "/pt" : `/pt${page.slug}`;
  const path = `niloo:~${unPt(page.slug) === "/" ? "" : unPt(page.slug)}`;
  const metaPara = page.intro.find((b) => b.t === "p" && metaFields(b.text));
  const period = metaPara ? metaFields(metaPara.text).find((f) => /^(Period|Período)/i.test(f.label))?.value : null;

  const oneline = useMemo(() => {
    if (!home) return null;
    const s = page.sections[0];
    return s.blocks.filter((b) => b.t === "h3").map((b) => links(b.text)[0]).filter(Boolean).slice(0, 3);
  }, [page]);

  const screens = useMemo(() => {
    const list = [{ id: "top", title: null, sha: hash7(unPt(page.slug)), blocks: null }];
    for (const s of page.sections) {
      const prev = list[list.length - 1];
      if (inner && MERGE.has(s.id) && prev.title) {
        prev.blocks = [...prev.blocks, { t: "h3", text: s.title }, ...s.blocks];
        continue;
      }
      list.push({ id: s.id, title: s.title, sha: hash7(unPt(page.slug) + s.id), blocks: s.blocks });
    }
    return list;
  }, [page]);
  const ids = screens.map((s) => s.id);
  const labelOf = (s) => s.title || (home ? "HEAD" : page.h1);

  const { track, inners, active, phase, leaving, switches, left, goTo, onFocusSlot } = useStage(ids);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = page.meta.title || page.h1;
  }, [page]);

  const next = screens[active + 1];
  const more = left > 8;

  return html`
  <a className="skip" href="#main">${ui.skip}</a>
  <header className="bar">
    <a className="brand" href=${href(base || "/")} aria-label="niloo.dev"><${WindowDots} size="sm" /><span className="brand__mark" aria-hidden="true">NILOO<span>_</span></span></a>
    <span className="bar__path" aria-hidden="true">${path}$ git log</span>
    <nav className="nav" aria-label="Main">
      <a href=${href(`${base}/work`)} aria-current=${/\/work/.test(page.slug) ? "page" : undefined}>${ui.work}</a>
      <a href=${href(`${base}/projects`)} aria-current=${/\/projects/.test(page.slug) ? "page" : undefined}>${ui.projects}</a>
      <a href=${href(`${base}/about`)} aria-current=${/\/about$/.test(page.slug) ? "page" : undefined}>${ui.about}</a>
      <${Button} variant="ghost" size="sm" href=${href(mirror)} hrefLang=${lang === "pt" ? "en" : "pt-BR"} lang=${lang === "pt" ? "en" : "pt-BR"} aria-label=${ui.otherLabel}>${ui.other}<//>
    </nav>
  </header>

  <nav className="rail" aria-label=${ui.screens}>
    <ol>
      ${screens.map((s, i) => html`<li key=${s.id} className=${"rail__node" + (i === active ? " is-on" : "") + (i < active ? " is-past" : "")}>
        <button type="button" onClick=${() => goTo(i, Math.abs(i - active) === 1)} aria-current=${i === active ? "step" : undefined}>
          <span className="rail__dot" aria-hidden="true"></span>
          <span className="rail__sha" aria-hidden="true">${s.sha}</span>
          <span className="rail__label">${labelOf(s)}</span>
        </button>
      </li>`)}
    </ol>
  </nav>

  <main id="main" className="track" ref=${track}>
    <div className="stage">
      <${GridBackground} drift=${!REDUCED} fade=${true} />
      ${screens.map((s, i) => html`<div key=${s.id} onFocusCapture=${onFocusSlot(i)}
          className=${"slot" + (i === active && phase === "on" ? " is-on" : "") + (i === leaving ? " is-off" : "") + (more && i === active && phase === "on" ? " has-more" : "")}>
        <div className="slot__inner" ref=${(el) => (inners.current[i] = el)}>
          ${s.title
            ? html`<${Screen} title=${s.title} id=${s.id} sha=${s.sha} path=${path} active=${i === active} phase=${phase} run=${switches + 1}><${Blocks} blocks=${s.blocks} k=${s.id} /><//>`
            : html`<section id="top" className="screen screen--hero"><${Hero} page=${page} home=${home} ui=${ui} sha=${s.sha} date=${home ? ui.since : period} oneline=${oneline} /></section>`}
        </div>
      </div>`)}
      ${!REDUCED && switches > 0 && html`<div key=${switches} className="tube-line" aria-hidden="true"></div>`}
      <${Scanlines} vignette=${true} />
    </div>
  </main>

  <footer className="next">
    <button type="button" className="next__go" onClick=${() => (more ? goTo(active, true, false, true) : goTo(active + 1))} disabled=${!next && !more} aria-label=${ui.goNext}>
      <span className="next__prompt" aria-hidden="true">$</span>
      ${more
        ? html`<span>↓ ${ui.more}</span>`
        : next
          ? html`<span className="next__text"><span className="next__sha">${next.sha}</span> ${ui.next}: ${labelOf(next)}</span>`
          : html`<span>${ui.end}</span>`}
      <span className="next__cursor" aria-hidden="true"></span>
    </button>
    <ol className="dots" aria-label=${ui.screens}>
      ${screens.map((s, i) => html`<li key=${s.id}><button type="button" className=${"dots__dot" + (i === active ? " is-on" : "") + (i < active ? " is-past" : "")}
        aria-label=${labelOf(s)} aria-current=${i === active ? "step" : undefined} onClick=${() => goTo(i, Math.abs(i - active) === 1)}></button></li>`)}
    </ol>
    <${ProgressBar} className="next__meter" value=${active + 1} max=${screens.length} segments=${screens.length} size="sm" label=${`${active + 1}/${screens.length}`} />
  </footer>`;
}

const root = document.getElementById("root");
root.dataset.accent = ACCENT ? "custom" : "green";
if (ACCENT) root.style.setProperty("--frog-accent", ACCENT);
fetch("content.json").then((r) => r.json()).then((content) => createRoot(root).render(html`<${Page} content=${content} />`));
