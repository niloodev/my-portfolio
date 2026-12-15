// niloo.dev prototype v3: "a retro desktop with windows" (decision round 2, seed f589f82c3b1a51f3).
// React 19 + @niloodev/frog-ui from esm.sh, htm instead of JSX, no build step.
// Text comes only from content.json (built from career-kb by build-content.mjs).
// Every screen is a desktop: windows open with the frog-ui CRT reveal, the taskbar is the navigation,
// one scroll step per screen (the step of the current site), long content scrolls inside its window.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";
import {
  Avatar, Button, DescriptionList, DropdownMenu, GridBackground, Heading, Link, List,
  Reveal, Scanlines, Terminal, Window,
} from "@niloodev/frog-ui";

const html = htm.bind(React.createElement);
const params = new URLSearchParams(location.search);
const ROUTE = params.get("p") || "/";
const ACCENT = /^#[0-9a-f]{6}$/i.test(params.get("accent") || "") ? params.get("accent") : null; // null = frog-ui green
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
let REDUCED = reducedQuery.matches;
reducedQuery.addEventListener?.("change", (e) => { REDUCED = e.matches; });

const IMAGES = {
  "/projects/frog-ui": "assets/projects/frog-ui-banner.png",
  "/projects/frog-devland": "assets/projects/frog-devland-banner.png",
  "/projects/magista-rpg": "assets/projects/magista-rpg.png",
  "/projects/lycaria": "assets/projects/lycaria-game-logo.png",
};

// Interface strings (chrome, not copy).
const UI = {
  en: { start: "Start", home: "Home", work: "Work", projects: "Projects", about: "About", other: "Português", otherShort: "PT", next: "scroll for the next screen", screens: "Open windows", viewer: "viewer", props: "properties", terminal: "terminal", help: "Commands: help, whoami, ls work, ls projects, open <name>, pt, en, clear", notFound: "command not found", tryHelp: "Try help.", opening: "opening", desktop: "Desktop", skip: "Skip to content", termLabel: "Terminal. Type a command, such as help" },
  pt: { start: "Iniciar", home: "Início", work: "Cases", projects: "Projetos", about: "Sobre", other: "English", otherShort: "EN", next: "role para a próxima tela", screens: "Janelas abertas", viewer: "visualizador", props: "propriedades", terminal: "terminal", help: "Comandos: help, whoami, ls work, ls projects, open <nome>, pt, en, clear", notFound: "comando não encontrado", tryHelp: "Tente help.", opening: "abrindo", desktop: "Área de trabalho", skip: "Pular para o conteúdo", termLabel: "Terminal. Digite um comando, como help" },
};

// ---------------------------------------------------------------- helpers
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
const fileName = (slug) => (unPt(slug).split("/").pop() || "home");
const plain = (s) => s.replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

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
const metaFields = (text) => {
  const parts = text.split(/\s·\s(?=\*\*)/);
  if (parts.length < 3 || !parts.every((p) => /^\*\*[^*]+:\*\*/.test(p))) return null;
  return parts.map((p) => { const m = p.match(/^\*\*([^*]+):\*\*\s*(.*)$/); return { label: m[1], value: m[2] }; });
};
const factItems = (items) => items.every((it) => /^\*\*[^*]+:\*\*/.test(it))
  ? items.map((it) => { const m = it.match(/^\*\*([^*]+):\*\*\s*(.*)$/s); return { label: m[1], value: m[2] }; })
  : null;

// ---------------------------------------------------------------- blocks (window bodies)
function Actions({ text }) {
  const all = links(text);
  const internal = all.filter((l) => l.url.startsWith("/"));
  const rest = all.filter((l) => !l.url.startsWith("/"));
  return html`<div className="actions">
    ${internal.map((l, i) => html`<${Button} key=${l.url} href=${href(l.url)} variant=${i === 0 ? "primary" : "outline"}>${stripEmoji(l.label)}<//>`)}
    <span className="actions__links">${rest.map((l, i) => html`<${React.Fragment} key=${l.url}>${i ? " · " : ""}<${Link} href=${href(l.url)} external=${isExternal(l.url)}>${stripEmoji(l.label)}<//><//>`)}</span>
  </div>`;
}

function Para({ text, k }) {
  if (isActionRow(text)) return html`<${Actions} text=${text} />`;
  const meta = metaFields(text);
  if (meta) return html`<${DescriptionList} direction="row" divided=${true} items=${meta.map((f, i) => ({ id: i, label: f.label, value: inline(f.value, `${k}-${i}`) }))} />`;
  const lines = text.split("\n");
  return html`<p className="p">${lines.map((l, i) => html`<${React.Fragment} key=${i}>${i ? html`<br />` : null}${inline(l, `${k}-${i}`)}<//>`)}</p>`;
}

function Quote({ lines, k }) {
  const body = lines.filter((l) => !/^\*\*/.test(l) && l.trim());
  const who = lines.find((l) => /^\*\*/.test(l)) || "";
  return html`<figure className="review">
    <blockquote>${body.map((l, i) => html`<p key=${i}>${inline(l, `${k}-${i}`)}</p>`)}</blockquote>
    ${who && html`<figcaption>${inline(who, `${k}-w`)}</figcaption>`}
  </figure>`;
}

function Blocks({ blocks, k = "b" }) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], key = `${k}${i}`;
    if (b.t === "h3") {
      const next = blocks[i + 1];
      const link = links(b.text)[0];
      if (next && next.t === "p" && link) {
        const [desc, ...meta] = next.text.split("\n");
        out.push(html`<article key=${key} className="file">
          <span className="file__icon" aria-hidden="true"></span>
          <div><h3 className="file__title">${inline(b.text, key)}</h3>
            <p className="p">${inline(desc, `${key}d`)}</p>
            ${meta.length ? html`<p className="file__meta">${inline(meta.join(" "), `${key}m`)}</p>` : null}</div>
        </article>`);
        i++;
        continue;
      }
      out.push(html`<h3 key=${key} className="h3">${inline(b.text, key)}</h3>`);
    } else if (b.t === "p") out.push(html`<${Para} key=${key} k=${key} text=${b.text} />`);
    else if (b.t === "ul") {
      const facts = factItems(b.items);
      if (facts) out.push(html`<${DescriptionList} key=${key} direction="row" divided=${true} items=${facts.map((f, j) => ({ id: j, label: f.label, value: inline(f.value, `${key}-${j}`) }))} />`);
      else out.push(html`<${List} key=${key} className="list" marker="caret" items=${b.items.map((it, j) => ({ id: j, content: inline(it, `${key}-${j}`) }))} />`);
    } else if (b.t === "quote") out.push(html`<${Quote} key=${key} k=${key} lines=${b.lines} />`);
    else if (b.t === "table") {
      out.push(b.head.length === 2
        ? html`<${DescriptionList} key=${key} direction="row" divided=${true} items=${b.rows.map((r, j) => ({ id: j, label: inline(r[0], `${key}-${j}a`), value: inline(r[1], `${key}-${j}b`) }))} />`
        : html`<div key=${key} className="table-wrap"><table className="table"><thead><tr>${b.head.map((h, j) => html`<th key=${j}>${inline(h, `${key}h${j}`)}</th>`)}</tr></thead><tbody>${b.rows.map((r, j) => html`<tr key=${j}>${r.map((c, x) => html`<td key=${x}>${inline(c, `${key}-${j}-${x}`)}</td>`)}</tr>`)}</tbody></table></div>`);
    }
  }
  return out;
}

// ---------------------------------------------------------------- windows
// A window that powers on with the frog-ui CRT reveal when its screen is on. Long bodies scroll inside.
function Win({ title, on, order = 0, active, onFront, className = "", children, footer, flush }) {
  return html`<${Reveal} effect="crt" shown=${REDUCED || on} repeat=${true} delay=${REDUCED ? 0 : 90 + order * 70}
      className=${"win " + (active ? "is-front " : "") + className} onPointerDown=${onFront} onFocusCapture=${onFront}>
    <${Window} title=${title} active=${active} flush=${flush} footer=${footer}>
      <div className="win__body">${children}</div>
    <//>
  <//>`;
}
// Which window of a screen is in front (lit border, on top). Clicking or tabbing into a window brings it forward.
function useFront(initial = 0) {
  const [front, setFront] = useState(initial);
  return (i) => ({ active: front === i, onFront: () => setFront(i) });
}

function Viewer({ src, name, caption, on, order, className, f = {} }) {
  return html`<${Win} ...${f} title=${`viewer: ${name}`} on=${on} order=${order} flush=${true} className=${"win--viewer " + (className || "")}
    footer=${caption ? html`<span className="viewer__cap">${caption}</span>` : null}>
    <img className="viewer__img" src=${src} alt=${caption || name} loading="lazy" />
  <//>`;
}

function Shell({ content, page, ui, on, order, seed, className, f = {} }) {
  const [lines, setLines] = useState(seed);
  useEffect(() => setLines(seed), [seed]);
  const lang = page.lang;
  const list = (kind) => Object.values(content.pages)
    .filter((p) => p.lang === lang && new RegExp(`^${lang === "pt" ? "/pt" : ""}/${kind}/`).test(p.slug))
    .map((p) => ({ id: p.slug, kind: "output", content: html`<${Link} href=${href(p.slug)}>${fileName(p.slug)}<//>` }));
  const run = (raw) => {
    const cmd = raw.trim();
    const [verb, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ").toLowerCase();
    const say = (out) => setLines((l) => [...l, { id: `c${l.length}`, kind: "command", content: cmd }, ...out.map((o, i) => (o.id ? o : { id: `o${l.length}-${i}`, kind: "output", content: o }))]);
    const go = (slug) => { say([`${ui.opening} ${slug}…`]); setTimeout(() => { location.href = href(slug); }, 250); };
    if (!verb) return;
    if (verb === "clear") return setLines([]);
    if (verb === "help") return say([ui.help]);
    if (verb === "whoami") return say([plain(content.pages[lang === "pt" ? "/pt/about" : "/about"].h1), "→ about"]) || go(lang === "pt" ? "/pt/about" : "/about");
    if (verb === "ls") return say(arg.startsWith("proj") ? list("projects") : list("work"));
    if (verb === "pt" || verb === "en") return go(verb === "pt" ? (unPt(page.slug) === "/" ? "/pt" : `/pt${unPt(page.slug)}`) : unPt(page.slug));
    if (verb === "open" || verb === "cd") {
      const target = Object.values(content.pages).find((p) => p.lang === lang && arg && fileName(p.slug).includes(arg.replace(/^~?\/?/, "")));
      if (target) return go(target.slug);
    }
    say([{ id: `e${Date.now()}`, kind: "error", content: `${ui.notFound}: ${verb}. ${ui.tryHelp}` }]);
  };
  return html`<${Win} ...${f} title=${`${ui.terminal}: niloo:~`} on=${on} order=${order} flush=${true} className=${"win--term " + (className || "")}>
    <${Terminal} prompt="niloo:~$" lines=${lines} onCommand=${run} label=${ui.termLabel} maxHeight="17rem" />
  <//>`;
}

// Splits a section into window-sized parts: leading blocks, then one window per plain h3.
function parts(blocks) {
  const out = [{ title: null, blocks: [] }];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const isEntry = b.t === "h3" && links(b.text).length && blocks[i + 1]?.t === "p";
    if (b.t === "h3" && !isEntry) { out.push({ title: plain(b.text), blocks: [] }); continue; }
    out[out.length - 1].blocks.push(b);
  }
  return out.filter((p) => p.title || p.blocks.length);
}

function SectionScreen({ s, on, page }) {
  const f = useFront(0);
  const ps = parts(s.blocks);
  const quotes = s.blocks.filter((b) => b.t === "quote");
  const entries = s.blocks.some((b, i) => b.t === "h3" && links(b.text).length && s.blocks[i + 1]?.t === "p");
  const projItems = s.blocks.find((b) => b.t === "ul" && b.items.some((it) => links(it).some((l) => IMAGES[unPt(l.url)])));
  const head = html`<${Heading} level=${2} size="md" className="h2" id=${`${s.id}-h`} tabIndex="-1">${s.title}<//>`;

  if (quotes.length > 1) {
    const rest = s.blocks.filter((b) => b.t !== "quote");
    return html`<div className="desk desk--tiles">
      ${quotes.map((q, i) => { const who = plain(q.lines.find((l) => /^\*\*/.test(l)) || "").split(",")[0];
        return html`<${Win} key=${i} ...${f(i)} title=${`review: ${who}`} on=${on} order=${i} className=${i === 0 ? "win--lead" : ""}>
          ${i === 0 ? head : null}<${Quote} k=${`${s.id}q${i}`} lines=${q.lines} />${i === quotes.length - 1 && rest.length ? html`<${Blocks} blocks=${rest} k=${`${s.id}r`} />` : null}
        <//>`; })}
    </div>`;
  }
  if (projItems) {
    const items = projItems.items;
    const others = s.blocks.filter((b) => b !== projItems);
    return html`<div className="desk desk--tiles desk--projects">
      <${Win} ...${f(0)} title=${`${fileName(page.slug)}/${s.id}`} on=${on} order=${0} className="win--lead">${head}<${Blocks} blocks=${others} k=${`${s.id}o`} /><//>
      ${items.map((it, i) => { const l = links(it)[0]; const img = l && IMAGES[unPt(l.url)];
        return img
          ? html`<${Viewer} key=${i} f=${f(i + 1)} src=${img} name=${`${fileName(l.url)}.png`} caption=${html`<span>${inline(it, `${s.id}p${i}`)}</span>`} on=${on} order=${i + 1} />`
          : html`<${Win} key=${i} ...${f(i + 1)} title=${l ? fileName(l.url) : "readme"} on=${on} order=${i + 1}><p className="p">${inline(it, `${s.id}p${i}`)}</p><//>`; })}
    </div>`;
  }
  if (entries || ps.length < 2) {
    return html`<div className="desk desk--single">
      <${Win} ...${f(0)} title=${entries ? `~${unPt(page.slug) === "/" ? "" : unPt(page.slug)}/${s.id}` : `${s.id}.txt`} on=${on} order=${0} className="win--lead">
        ${head}<${Blocks} blocks=${s.blocks} k=${s.id} />
      <//>
    </div>`;
  }
  return html`<div className=${"desk desk--tiles" + (ps.length > 4 ? " desk--many" : "")}>
    ${ps.map((p, i) => html`<${Win} key=${i} ...${f(i)} title=${p.title ? p.title.toLowerCase().replace(/[^a-z0-9à-ú]+/gi, "-").replace(/^-|-$/g, "") + ".txt" : `${s.id}.txt`} on=${on} order=${i} className=${i === 0 ? "win--lead" : ""}>
      ${i === 0 ? head : null}${p.title ? html`<h3 className="h3 h3--win">${p.title}</h3>` : null}<${Blocks} blocks=${p.blocks} k=${`${s.id}${i}`} />
    <//>`)}
  </div>`;
}

function lsSeed(content, page, kind) {
  const pre = page.lang === "pt" ? "/pt" : "";
  const items = Object.values(content.pages).filter((p) => p.lang === page.lang && p.slug.startsWith(`${pre}/${kind}/`));
  const rows = items.map((p) => {
    const meta = p.intro.find((x) => x.t === "p" && metaFields(x.text));
    const period = meta ? metaFields(meta.text).find((x) => /^(Period|Período)/i.test(x.label))?.value || "" : "";
    const years = period.match(/\b20\d\d\b/g) || [];
    return { p, when: years[0] || "", sort: /now|hoje/i.test(period) ? 9999 : Number(years[years.length - 1] || 0) };
  }).sort((a, b) => b.sort - a.sort || a.p.slug.localeCompare(b.p.slug));
  return [{ id: "ls", kind: "command", content: `ls ~/${kind}` }, ...rows.map(({ p, when }) => (
    { id: p.slug, kind: "output", content: html`<span className="ls">${when ? html`<span className="ls__year">${when} </span>` : null}<${Link} href=${href(p.slug)}>${fileName(p.slug)}<//></span>` }))];
}

function HeroScreen({ page, home, ui, on, content }) {
  const f = useFront(0);
  const m = page.h1.match(/^(.*?) \((.*?)\), (.*)$/);
  const isAbout = /\/about$/.test(page.slug);
  const index = (/^\/(pt\/)?(work|projects)$/.exec(page.slug) || [])[2];
  const meta = page.intro.find((b) => b.t === "p" && metaFields(b.text));
  const body = page.intro.filter((b) => b !== meta);
  const img = IMAGES[unPt(page.slug)];
  const title = home ? "whoami.txt" : `${fileName(page.slug)}.md`;
  const h1 = m
    ? html`<${Heading} level=${1} color="accent" glow=${true} cursor=${true} className="h1 h1--split" tabIndex="-1"><span className="h1__name">${m[1]}</span><span className="h1__handle"> (${m[2]})</span><span className="sr-only">,</span> <br /><span className="h1__role">${m[3]}</span><//>`
    : html`<${Heading} level=${1} size="lg" className="h1" tabIndex="-1">${page.h1}<//>`;
  const seed = useMemo(() => (home || index === "work" ? lsSeed(content, page, "work") : index === "projects" ? lsSeed(content, page, "projects") : null), [page]);

  if (index === "projects") {
    const shots = Object.keys(IMAGES);
    return html`<div className="desk desk--tiles desk--projects">
      <${Win} ...${f(0)} title=${title} on=${on} order=${0} className="win--lead">${h1}<div className="hero__body"><${Blocks} blocks=${body} k="intro" /></div><//>
      ${shots.map((slug, i) => html`<${Viewer} key=${slug} f=${f(i + 1)} src=${IMAGES[slug]} name=${`${fileName(slug)}.png`}
        caption=${html`<${Link} href=${href((page.lang === "pt" ? "/pt" : "") + slug)}>${fileName(slug)}<//>`} on=${on} order=${i + 1} />`)}
    </div>`;
  }

  return html`<div className=${"desk desk--hero" + (home ? " desk--home" : "") + (meta || img || isAbout || index ? " desk--aside" : "")}>
    <${Win} ...${f(0)} title=${title} on=${on} order=${0} className="win--lead win--who">
      ${h1}<div className="hero__body"><${Blocks} blocks=${body} k="intro" /></div>
    <//>
    ${isAbout && html`<${Win} ...${f(1)} title=${`${ui.viewer}: ezequiel-nilo.webp`} on=${on} order=${1} flush=${true} className="win--viewer win--photo">
      <img className="viewer__img" src="assets/ezequiel-nilo-avatar.webp" alt="Ezequiel Nilo (niloodev)" /><//>`}
    ${img && html`<${Viewer} f=${f(1)} src=${img} name=${`${fileName(page.slug)}.png`} on=${on} order=${1} />`}
    ${meta && html`<${Win} ...${f(2)} title=${`${ui.props}: ${fileName(page.slug)}`} on=${on} order=${2} className="win--props"><${Para} text=${meta.text} k="meta" /><//>`}
    ${home && html`<${Viewer} f=${f(1)} src=${IMAGES["/projects/frog-ui"]} name="frog-ui-banner.png" caption=${html`<${Link} href=${href(lang(page) + "/projects/frog-ui")}>@niloodev/frog-ui<//>`} on=${on} order=${1} className="win--feature" />`}
    ${seed && html`<${Shell} f=${f(2)} content=${content} page=${page} ui=${ui} on=${on} order=${2} seed=${seed} className=${home ? "win--shell" : "win--shell win--shell-side"} />`}
  </div>`;
}
const lang = (page) => (page.lang === "pt" ? "/pt" : "");

// ---------------------------------------------------------------- stage
// Step of the current site (components/effects/Experience.tsx): one viewport of scroll per screen,
// the hero a bit shorter; switching hides the old windows and powers the new ones on.
function useStage(ids) {
  const count = ids.length;
  const track = useRef(null);
  const geo = useRef({ starts: [], top: 0 });
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState("on");
  const activeRef = useRef(0), timer = useRef(0), first = useRef(true), raf = useRef(0), pendingFocus = useRef(-1);

  const measure = useCallback(() => {
    const vh = innerHeight;
    const starts = [];
    let cursor = 0;
    for (let i = 0; i < count; i++) { starts.push(cursor); cursor += Math.round(vh * (i === 0 ? 0.85 : 1)); }
    if (track.current) track.current.style.height = `${cursor + vh}px`;
    const top = track.current ? track.current.getBoundingClientRect().top + scrollY : 0;
    geo.current = { starts, top };
  }, [count]);

  const focusScreen = (i) => document.querySelectorAll(".screen")[i]?.querySelector("h1, h2")?.focus({ preventScroll: true });

  const commit = (idx) => {
    activeRef.current = idx;
    history.replaceState(null, "", `${location.search}#${ids[idx]}`);
    clearTimeout(timer.current);
    if (REDUCED || first.current) { setActive(idx); setPhase("on"); return; }
    setPhase("off");
    timer.current = setTimeout(() => { setActive(activeRef.current); setPhase("on"); }, 160);
  };

  const update = useCallback(() => {
    raf.current = 0;
    const { starts, top } = geo.current;
    if (!starts.length) return;
    const y = Math.max(0, scrollY - top);
    const guard = 6;
    let raw = 0;
    for (let i = 0; i < starts.length; i++) if (y >= starts[i]) raw = i;
    let idx = activeRef.current;
    if (first.current) idx = raw;
    else if (raw > idx && y >= starts[raw] + guard) idx = raw;
    else if (raw < idx && y <= starts[idx] - guard) idx = raw;
    if (idx !== activeRef.current || first.current) commit(idx);
    first.current = false;
  }, []);

  const goTo = useCallback((i, focus = true) => {
    const { starts, top } = geo.current;
    if (i < 0 || i >= starts.length) return;
    scrollTo({ top: top + starts[i] + 8, behavior: "auto" });
    if (focus) pendingFocus.current = i;
  }, []);

  useEffect(() => {
    if (phase === "on" && pendingFocus.current === active) { pendingFocus.current = -1; focusScreen(active); }
  }, [active, phase]);

  useLayoutEffect(() => {
    measure();
    const h = ids.findIndex((id) => `#${id}` === location.hash);
    if (h > 0) scrollTo({ top: geo.current.top + geo.current.starts[h] + 8, behavior: "auto" });
    update();
    const onScroll = () => { if (!raf.current) raf.current = requestAnimationFrame(update); };
    const onResize = () => { measure(); update(); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); clearTimeout(timer.current); cancelAnimationFrame(raf.current); };
  }, [measure, update]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = document.activeElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName || "") || el?.isContentEditable) return;
      if (e.key === " " && el?.closest("a, button, summary, [role=button]")) return;
      const i = activeRef.current;
      if (["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) { e.preventDefault(); goTo(i + 1); }
      else if (["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) { e.preventDefault(); goTo(i - 1); }
      else if (e.key === "Home") { e.preventDefault(); goTo(0); }
      else if (e.key === "End") { e.preventDefault(); goTo(count - 1); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [goTo, count]);

  const onFocusScreen = (i) => () => { if (i !== activeRef.current) goTo(i, false); };
  return { track, active, phase, goTo, onFocusScreen };
}

// ---------------------------------------------------------------- page
const MERGE = new Set(["stack", "related", "relacionados"]);

function Page({ content }) {
  const page = content.pages[ROUTE] || content.pages["/"];
  const ui = UI[page.lang];
  const home = page.slug === "/" || page.slug === "/pt";
  const inner = !home && !/\/about$/.test(page.slug) && !/^\/(pt\/)?(work|projects)$/.test(page.slug);
  const base = lang(page);
  const mirror = page.lang === "pt" ? unPt(page.slug) : page.slug === "/" ? "/pt" : `/pt${page.slug}`;

  const screens = useMemo(() => {
    const list = [{ id: "top", title: home ? "whoami.txt" : `${fileName(page.slug)}.md`, hero: true }];
    for (const s of page.sections) {
      const prev = list[list.length - 1];
      if (inner && MERGE.has(s.id) && !prev.hero) { prev.blocks = [...prev.blocks, { t: "h3", text: s.title }, ...s.blocks]; continue; }
      list.push({ id: s.id, title: s.title, blocks: s.blocks });
    }
    return list;
  }, [page]);
  const ids = screens.map((s) => s.id);
  const { track, active, phase, goTo, onFocusScreen } = useStage(ids);

  useEffect(() => {
    document.documentElement.lang = page.lang === "pt" ? "pt-BR" : "en";
    document.title = page.meta.title || page.h1;
  }, [page]);

  const icons = [
    { label: ui.work.toLowerCase(), url: `${base}/work`, folder: true, on: /\/work/.test(page.slug) },
    { label: ui.projects.toLowerCase(), url: `${base}/projects`, folder: true, on: /\/projects/.test(page.slug) },
    { label: "about.txt", url: `${base}/about`, on: /\/about$/.test(page.slug) },
    { label: "github", url: "https://github.com/niloodev" },
    { label: "contact", url: `${base || "/"}#lets-talk`.replace("//", "/") },
  ];
  const menu = [
    { label: ui.home, href: href(base || "/") },
    { label: ui.work, href: href(`${base}/work`) },
    { label: ui.projects, href: href(`${base}/projects`) },
    { label: ui.about, href: href(`${base}/about`) },
    { type: "separator" },
    { label: ui.other, href: href(mirror) },
  ];

  return html`
  <a className="skip" href="#main">${ui.skip}</a>
  <nav className="icons" aria-label=${ui.desktop}>
    ${icons.map((ic) => html`<a key=${ic.label} className=${"icon" + (ic.folder ? " icon--folder" : "") + (ic.on ? " is-on" : "")} href=${href(ic.url)} target=${isExternal(ic.url) ? "_blank" : undefined} rel=${isExternal(ic.url) ? "noopener" : undefined}>
      <span className="icon__glyph" aria-hidden="true"></span><span className="icon__label">${ic.label}</span></a>`)}
  </nav>

  <main id="main" className="track" ref=${track}>
    <div className="stage">
      <${GridBackground} fade=${true} />
      ${screens.map((s, i) => html`<section key=${s.id} id=${s.id} onFocusCapture=${onFocusScreen(i)} aria-labelledby=${s.hero ? undefined : `${s.id}-h`}
          className=${"screen" + (i === active ? " is-on" : "")}>
        ${s.hero
          ? html`<${HeroScreen} page=${page} home=${home} ui=${ui} on=${i === active && phase === "on"} content=${content} />`
          : html`<${SectionScreen} s=${s} on=${i === active && phase === "on"} page=${page} />`}
      </section>`)}
      <${Scanlines} vignette=${true} />
    </div>
  </main>

  <footer className="taskbar">
    <${DropdownMenu} label=${ui.start} items=${menu} trigger=${html`<${Button} variant="primary" size="sm" lettering="pixel" className="start">NILOO_<//>`} />
    <nav className="tasks" aria-label=${ui.screens}>
      ${screens.map((s, i) => html`<button key=${s.id} type="button" className=${"task" + (i === active ? " is-on" : "")} aria-current=${i === active ? "step" : undefined} onClick=${() => goTo(i)}>
        ${s.hero ? s.title : s.title}</button>`)}
    </nav>
    <span className="tray"><a className="tray__lang" href=${href(mirror)} hrefLang=${page.lang === "pt" ? "en" : "pt-BR"} lang=${page.lang === "pt" ? "en" : "pt-BR"} aria-label=${ui.other}>${ui.otherShort}</a><span className="tray__hint">${ui.next}</span></span>
  </footer>`;
}

const root = document.getElementById("root");
root.dataset.accent = ACCENT ? "custom" : "green";
if (ACCENT) root.style.setProperty("--frog-accent", ACCENT);
fetch("content.json").then((r) => r.json()).then((content) => createRoot(root).render(html`<${Page} content=${content} />`));
