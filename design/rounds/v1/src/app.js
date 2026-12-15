// niloo.dev prototype v1: "the career as a git log".
// React 19 + @niloodev/frog-ui from esm.sh, htm instead of JSX, no build step.
// Text comes only from content.json (built from career-kb by build-content.mjs).
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";
import { Avatar, Button, Heading, Kbd, Link, ProgressBar, Reveal, Text } from "@niloodev/frog-ui";

const html = htm.bind(React.createElement);
const params = new URLSearchParams(location.search);
const ROUTE = params.get("p") || "/";
const ACCENT = /^#[0-9a-f]{6}$/i.test(params.get("accent") || "") ? params.get("accent") : "#7d2430";
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Interface strings (chrome, not copy). Kept tiny and listed in design/critiques for review.
const UI = {
  en: { work: "Work", projects: "Projects", about: "About", other: "PT", otherLabel: "Ler em português", next: "next", last: "end of log", screen: "Screen", of: "of", key: "to go on", head: "HEAD", skip: "Skip to content" },
  pt: { work: "Cases", projects: "Projetos", about: "Sobre", other: "EN", otherLabel: "Read in English", next: "próximo", last: "fim do log", screen: "Tela", of: "de", key: "para seguir", head: "HEAD", skip: "Pular para o conteúdo" },
};

// ---------------------------------------------------------------- helpers
const hash7 = (s) => {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};
const href = (url) => {
  if (url.startsWith("/")) {
    const [path, anchor] = url.split("#");
    return `?p=${encodeURIComponent(path || "/")}${params.get("accent") ? `&accent=${encodeURIComponent(ACCENT)}` : ""}${anchor ? `#${anchor}` : ""}`;
  }
  return url;
};
const isExternal = (url) => /^https?:/.test(url) && !/niloo\.dev/.test(url);
const stripEmoji = (s) => s.replace(/\p{Extended_Pictographic}️?/gu, "").trim();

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
// A paragraph that is only links joined by "·" becomes an action row.
const isActionRow = (text) => {
  const l = links(text);
  return l.length >= 2 && text.replace(/\[[^\]]+\]\([^)]+\)/g, "").replace(/[·\s]/g, "").replace(/\p{Extended_Pictographic}/gu, "").length === 0;
};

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
  return html`<div className="table-wrap"><table className="table">
    <thead><tr>${head.map((h, i) => html`<th key=${i} scope="col">${inline(h, `${k}-h${i}`)}</th>`)}</tr></thead>
    <tbody>${rows.map((r, i) => html`<tr key=${i}>${r.map((c, j) => j === 0 ? html`<th key=${j} scope="row">${inline(c, `${k}-${i}-${j}`)}</th>` : html`<td key=${j}>${inline(c, `${k}-${i}-${j}`)}</td>`)}</tr>`)}</tbody>
  </table></div>`;
}

// Generic renderer. h3 + following paragraph pairs become "log entries".
function Blocks({ blocks, k = "b" }) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], key = `${k}${i}`;
    if (b.t === "h3") {
      const next = blocks[i + 1];
      const titleLink = links(b.text)[0];
      const entryBody = next && next.t === "p" && titleLink ? next : null;
      if (entryBody) {
        const [desc, ...meta] = entryBody.text.split("\n");
        out.push(html`<article key=${key} className="entry">
          <span className="entry__hash" aria-hidden="true">${hash7(titleLink.url)}</span>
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
    else if (b.t === "ul") out.push(html`<ul key=${key} className="list">${b.items.map((it, j) => html`<li key=${j}>${it.split("\n").map((l, x) => html`<${React.Fragment} key=${x}>${x ? html`<br />` : null}${inline(l, `${key}-${j}-${x}`)}<//>`)}</li>`)}</ul>`);
    else if (b.t === "quote") out.push(html`<${Quote} key=${key} k=${key} lines=${b.lines} />`);
    else if (b.t === "table") out.push(html`<${Table} key=${key} k=${key} head=${b.head} rows=${b.rows} />`);
  }
  return out;
}

// ---------------------------------------------------------------- screens
function Hero({ page, home }) {
  const m = page.h1.match(/^(.*?) \((.*?)\), (.*)$/);
  const isAbout = /\/about$/.test(page.slug);
  return html`<header className=${"hero" + (home ? " hero--home" : "")}>
    ${home && html`<div className="commit" aria-hidden="true">
      <span className="commit__sha">commit 7d2430e</span> (<span className="commit__head">HEAD</span> -> <span className="commit__ref">main</span>)
    </div>`}
    <div className="hero__title">
      ${isAbout && html`<${Avatar} name="Ezequiel Nilo (niloodev)" src="assets/ezequiel-nilo-avatar.webp" size="xl" />`}
      ${m
        ? html`<h1 className="h1 h1--split" tabIndex="-1"><span className="h1__name">${m[1]}</span> <span className="h1__handle">(${m[2]}),</span> <span className="h1__role">${m[3]}</span></h1>`
        : html`<h1 className="h1" tabIndex="-1">${page.h1}</h1>`}
    </div>
    <div className="hero__body"><${Blocks} blocks=${page.intro} k="intro" /></div>
  </header>`;
}

function Screen({ title, id, sha, index, active, phase, children }) {
  const shown = REDUCED ? true : active && phase === "on";
  return html`<section id=${id} className="screen" aria-labelledby=${`${id}-h`} data-index=${index}>
    <div className="screen__inner">
      ${title && html`<div className="commit" aria-hidden="true"><span className="commit__sha">commit ${sha}</span></div>`}
      ${title && html`<${Reveal} effect="glitch" shown=${shown} repeat=${true}><h2 className="h2" id=${`${id}-h`} tabIndex="-1">${title}</h2><//>`}
      <${Reveal} effect="crt" shown=${shown} repeat=${true} delay=${title ? 90 : 0}><div className="screen__content">${children}</div><//>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- stage
// Contract: design/STAGE.md. One sticky stage; each section is a screen; scroll is split in segments;
// a screen taller than the stage scrolls inside its own segment; switching plays the CRT tube.
function useStage(count, ui) {
  const track = useRef(null);
  const inners = useRef([]);
  const geo = useRef({ starts: [], lens: [], overs: [], usable: 0 });
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState("on");
  const [leaving, setLeaving] = useState(-1);
  const activeRef = useRef(0);

  const measure = useCallback(() => {
    const vh = innerHeight;
    const usable = vh - 52 - 56;
    let cursor = 0;
    const starts = [], lens = [], overs = [];
    for (let i = 0; i < count; i++) {
      const el = inners.current[i];
      const over = el ? Math.max(0, el.scrollHeight - usable) : 0;
      const len = Math.round(usable * 0.75) + over;
      starts.push(cursor); lens.push(len); overs.push(over);
      cursor += len;
    }
    geo.current = { starts, lens, overs, usable };
    if (track.current) track.current.style.height = `${cursor + vh}px`;
  }, [count]);

  const trackTop = () => (track.current ? track.current.getBoundingClientRect().top + scrollY : 0);

  const update = useCallback(() => {
    const { starts, lens, overs, usable } = geo.current;
    if (!starts.length) return;
    const y = Math.max(0, scrollY - trackTop());
    const lead = usable * 0.2;
    let idx = 0;
    for (let i = 0; i < starts.length; i++) if (y >= starts[i] - lead) idx = i;
    // inner scroll of the screen that is on
    inners.current.forEach((el, i) => {
      if (!el) return;
      const t = i === idx ? Math.min(overs[i], Math.max(0, y - starts[i])) : i < idx ? overs[i] : 0;
      el.style.transform = `translateY(${-t}px)`;
    });
    if (idx !== activeRef.current) {
      const from = activeRef.current;
      activeRef.current = idx;
      if (REDUCED) { setActive(idx); setPhase("on"); setLeaving(-1); }
      else {
        setLeaving(from); setPhase("off");
        setTimeout(() => { setActive(idx); setLeaving(-1); setPhase("on"); }, 140 + 70);
      }
      history.replaceState(null, "", `${location.search}#${document.querySelectorAll(".screen")[idx]?.id || ""}`);
    }
  }, []);

  const goTo = useCallback((i, smooth = true) => {
    const { starts } = geo.current;
    if (i < 0 || i >= starts.length) return;
    scrollTo({ top: trackTop() + starts[i] + 1, behavior: smooth && !REDUCED ? "smooth" : "auto" });
    const h = document.querySelectorAll(".screen")[i]?.querySelector("h2, h1");
    setTimeout(() => h?.focus({ preventScroll: true }), smooth && !REDUCED ? 450 : 0);
  }, []);

  useLayoutEffect(() => {
    measure();
    const hashIdx = [...document.querySelectorAll(".screen")].findIndex((s) => `#${s.id}` === location.hash);
    if (hashIdx > 0) goTo(hashIdx, false);
    update();
    const onResize = () => { measure(); update(); };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", onResize); };
  }, [measure, update, goTo]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) return;
      const { starts, overs, usable } = geo.current;
      const i = activeRef.current;
      const y = scrollY - trackTop();
      const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (down) {
        e.preventDefault();
        const innerLeft = starts[i] + overs[i] - y;
        if (innerLeft > 8) scrollTo({ top: scrollY + Math.min(innerLeft, usable * 0.8), behavior: REDUCED ? "auto" : "smooth" });
        else goTo(i + 1);
      } else if (up) {
        e.preventDefault();
        const innerDone = y - starts[i];
        if (innerDone > 8 && overs[i] > 0) scrollTo({ top: scrollY - Math.min(innerDone, usable * 0.8), behavior: REDUCED ? "auto" : "smooth" });
        else goTo(i - 1);
      } else if (e.key === "Home") { e.preventDefault(); goTo(0, false); }
      else if (e.key === "End") { e.preventDefault(); goTo(geo.current.starts.length - 1, false); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [goTo]);

  return { track, inners, active, phase, leaving, goTo };
}

// ---------------------------------------------------------------- page
function Page({ content }) {
  const page = content.pages[ROUTE] || content.pages["/"];
  const lang = page.lang;
  const ui = UI[lang];
  const home = page.slug === "/" || page.slug === "/pt";
  const base = lang === "pt" ? "/pt" : "";
  const mirror = lang === "pt" ? page.slug.replace(/^\/pt/, "") || "/" : page.slug === "/" ? "/pt" : `/pt${page.slug}`;

  const screens = useMemo(() => [
    { id: "top", title: null, label: home ? ui.head : page.h1, sha: "7d2430e", body: html`<${Hero} page=${page} home=${home} />` },
    ...page.sections.map((s) => ({ id: s.id, title: s.title, label: s.title, sha: hash7(page.slug + s.id), body: html`<${Blocks} blocks=${s.blocks} k=${s.id} />` })),
  ], [page]);

  const { track, inners, active, phase, leaving, goTo } = useStage(screens.length, ui);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = page.meta.title || page.h1;
  }, [page]);

  const next = screens[active + 1];

  return html`
  <a className="skip" href="#main">${ui.skip}</a>
  <header className="bar">
    <a className="brand" href=${href(base || "/")} aria-label="niloo.dev">NILOO<span aria-hidden="true">_</span></a>
    <nav className="nav" aria-label="Main">
      <a href=${href(`${base}/work`)} aria-current=${page.slug.includes("/work") ? "page" : undefined}>${ui.work}</a>
      <a href=${href(`${base}/projects`)} aria-current=${page.slug.includes("/projects") ? "page" : undefined}>${ui.projects}</a>
      <a href=${href(`${base}/about`)} aria-current=${page.slug.endsWith("/about") ? "page" : undefined}>${ui.about}</a>
    </nav>
    <a className="lang" href=${href(mirror)} hrefLang=${lang === "pt" ? "en" : "pt-BR"} lang=${lang === "pt" ? "en" : "pt-BR"} aria-label=${ui.otherLabel}>${ui.other}</a>
  </header>

  <div className="layout">
    <nav className="rail" aria-label=${ui.screen}>
      <ol>
        ${screens.map((s, i) => html`<li key=${s.id} className=${"rail__node" + (i === active ? " is-on" : "") + (i < active ? " is-past" : "")}>
          <button type="button" onClick=${() => goTo(i, Math.abs(i - active) === 1)} aria-current=${i === active ? "step" : undefined}>
            <span className="rail__dot" aria-hidden="true"></span>
            <span className="rail__sha" aria-hidden="true">${s.sha}</span>
            <span className="rail__label">${s.label}</span>
          </button>
        </li>`)}
      </ol>
    </nav>

    <main id="main" className="track" ref=${track}>
      <div className="stage">
        ${screens.map((s, i) => html`<div key=${s.id}
            className=${"slot" + (i === active && phase === "on" ? " is-on" : "") + (i === leaving ? " is-off" : "") + (i === active && phase !== "on" ? " is-waiting" : "")}
            aria-hidden=${i === active ? undefined : "true"}>
          <div className="slot__inner" ref=${(el) => (inners.current[i] = el)}>
            <${Screen} title=${s.title} id=${s.id} sha=${s.sha} index=${i} active=${i === active} phase=${phase}>${s.body}<//>
          </div>
        </div>`)}
      </div>
    </main>
  </div>

  <footer className="next">
    <span className="next__label">${next ? html`<span className="next__sha" aria-hidden="true">${next.sha}</span> ${ui.next}: ${next.label}` : ui.last}</span>
    <span className="next__keys"><${Kbd}>↓<//> <span className="next__hint">${ui.key}</span>
      <${ProgressBar} className="next__meter" value=${active + 1} max=${screens.length} segments=${screens.length} size="sm" label=${`${ui.screen} ${active + 1}/${screens.length}`} />
    </span>
  </footer>`;
}

const root = document.getElementById("root");
root.dataset.accent = "custom";
root.style.setProperty("--frog-accent", ACCENT);
fetch("content.json").then((r) => r.json()).then((content) => createRoot(root).render(html`<${Page} content=${content} />`));
