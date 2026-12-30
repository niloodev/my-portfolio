// niloo.dev prototype v4: "a retro desktop with windows" (decision round 2, seed:f589f82c3b1a51f3).
// React 19 + @niloodev/frog-ui from esm.sh, htm instead of JSX, no build step.
// Text comes only from content.json (built from career-kb by build-content.mjs).
//
// Navigation hierarchy (design/NAV-STUDY.md):
//   menu bar (top)   = pages, the formal route: NILOO_ home, Work, Projects, About, language, clock
//   task bar (below) = the screens of THIS page: path, one tab per screen, N/M, previous/next
//   desktop icons    = shortcuts, on the home only
//   terminal         = shortcuts for whoever explores
// Every screen is a desktop: short sections share one, windows are real (front, drag, shade, maximize,
// close) and reset when the screen changes. One scroll step per screen (the step of the current site).
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";
import {
  ArrowDownIcon, ArrowUpIcon, BarChart, Breadcrumb, Button, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon,
  ClockIcon, CopyField, DescriptionList, DropdownMenu,
  ExternalLinkIcon, FileIcon, FolderIcon, GridBackground, Heading, IconButton, InboxIcon, Link, List, Logo,
  MenuIcon, MinusIcon, ProgressBar, Reveal, Scanlines, SquareIcon, Terminal, TerminalIcon, Timeline, TimelineItem,
  UndoIcon, UserIcon, Window, XIcon,
} from "@niloodev/frog-ui";
import { VISUALS } from "./visuals.js";

const html = htm.bind(React.createElement);
const params = new URLSearchParams(location.search);
const ROUTE = params.get("p") || "/";
const ACCENT = /^#[0-9a-f]{6}$/i.test(params.get("accent") || "") ? params.get("accent") : null; // null = frog-ui green
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
let REDUCED = reducedQuery.matches;
reducedQuery.addEventListener?.("change", (e) => { REDUCED = e.matches; });
const MOBILE = "(max-width: 700px)";
const DRAG = "(min-width: 1024px) and (pointer: fine)";

// fit: "cover" fills the frame, "contain" keeps logos whole on the sunken background.
const IMAGES = {
  "/projects/frog-ui": { src: "assets/projects/frog-ui-banner.png", fit: "cover" },
  "/projects/frog-devland": { src: "assets/projects/frog-devland-banner.png", fit: "cover" },
  "/projects/magista-rpg": { src: "assets/projects/magista-rpg.png", fit: "contain" },
  "/projects/lycaria": { src: "assets/projects/lycaria-game-logo.png", fit: "contain" },
};

// Interface strings (chrome, not copy).
const UI = {
  en: {
    home: "Home", work: "Work", projects: "Projects", about: "About", allWork: "All work", allProjects: "All projects",
    other: "Português", otherShort: "PT", menu: "Menu", mainNav: "Pages", path: "You are here", screens: "Screens on this page",
    overview: "Overview", prev: "Previous screen", next: "Next screen", desktop: "Desktop shortcuts", skip: "Skip to content",
    min: "Minimize", unmin: "Expand", max: "Maximize", restore: "Restore size", close: "Close", reopen: "Reopen",
    closed: "Closed windows", windows: "Windows on this screen", viewer: "viewer", props: "properties", terminal: "terminal",
    prevPart: "Previous", nextPart: "Next", of: "of", copy: "Copy", copied: "Copied",
    icons: { work: "work/", projects: "projects/", about: "about.md", github: "github.url", contact: "contact.txt" },
    help: "Commands: help, whoami, ls work, ls projects, open <name>, contact, pt, en, clear",
    notFound: "command not found", noFile: "no such file", tryHelp: "Try help.", opening: "opening",
    termLabel: "Terminal. Type a command, such as help", city: "São Paulo",
    typeHelp: "type help for commands", photo: "photo.webp", openAbout: "more: open about", showTable: "Show table", showChart: "Show chart", allFeatured: "All featured work", email: "Email me", tryLs: "Try ls work or ls projects.",
    nextCase: "Next case", nextProject: "Next project", next_: "next", talk: "Or write to me",
  },
  pt: {
    home: "Início", work: "Cases", projects: "Projetos", about: "Sobre", allWork: "Todos os cases", allProjects: "Todos os projetos",
    other: "English", otherShort: "EN", menu: "Menu", mainNav: "Páginas", path: "Você está aqui", screens: "Telas desta página",
    overview: "Visão geral", prev: "Tela anterior", next: "Próxima tela", desktop: "Atalhos da área de trabalho", skip: "Pular para o conteúdo",
    min: "Minimizar", unmin: "Expandir", max: "Maximizar", restore: "Tamanho normal", close: "Fechar", reopen: "Reabrir",
    closed: "Janelas fechadas", windows: "Janelas desta tela", viewer: "visualizador", props: "propriedades", terminal: "terminal",
    prevPart: "Anterior", nextPart: "Próximo", of: "de", copy: "Copiar", copied: "Copiado",
    icons: { work: "cases/", projects: "projetos/", about: "sobre.md", github: "github.url", contact: "contato.txt" },
    help: "Comandos: help, whoami, ls work, ls projects, open <nome>, contact, pt, en, clear",
    notFound: "comando não encontrado", noFile: "arquivo não encontrado", tryHelp: "Tente help.", opening: "abrindo",
    termLabel: "Terminal. Digite um comando, como help", city: "São Paulo",
    typeHelp: "digite help para ver os comandos", photo: "foto.webp", openAbout: "mais: open about", showTable: "Ver tabela", showChart: "Ver gráfico", allFeatured: "Todos os destaques", email: "Mande um e-mail", tryLs: "Tente ls work ou ls projects.",
    nextCase: "Próximo case", nextProject: "Próximo projeto", next_: "próximo", talk: "Ou me escreva",
  },
};

// ---------------------------------------------------------------- helpers
const unPt = (slug) => slug.replace(/^\/pt(?=\/|$)/, "") || "/";
const langBase = (page) => (page.lang === "pt" ? "/pt" : "");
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
const slugify = (s) => plain(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const weight = (blocks) => JSON.stringify(blocks).length;
const hasMail = (s) => JSON.stringify(s.blocks).includes("mailto:");
const L = (x, lang) => (x == null || typeof x !== "object" ? x : x[lang] ?? x.en);
// Visuals of a page, resolved to its own section ids (the PT page uses the section at the same position).
const VW = { flow: 800, report: 450, meters: 500, split: 700, bars: 700, timeline: 700, sim: 800, scene: 800, session: 660, ladder: 800, plan: 900, tree: 1600, article: 300, lanes: 800 };
function visualsFor(page, content) {
  const en = content.pages[unPt(page.slug)];
  return (VISUALS[unPt(page.slug)] || []).map((v, i) => {
    const at = en ? en.sections.findIndex((x) => x.id === v.at) : -1;
    return { ...v, key: `vis${i}`, sec: v.at === "top" ? "top" : at >= 0 ? page.sections[at]?.id : null };
  }).filter((v) => v.sec);
}
// Window titles are labels (frog-ui: Silkscreen for one to three words): a slug cut to three meaningful words.
const STOP = new Set(["a", "an", "the", "and", "of", "to", "from", "in", "on", "it", "its", "i", "my", "for", "with", "e", "o", "os", "as", "de", "do", "da", "dos", "das", "em", "no", "na", "um", "uma", "que", "eu", "meu", "minha", "para", "com", "this", "these", "este", "esta", "neste", "nesta", "ele", "how", "como"]);
const shortName = (slug) => {
  let words = slug.split("-").filter(Boolean);
  if (slug.length <= 16) return slug;
  words = words.filter((w) => !STOP.has(w)).slice(0, 3);
  while (words.length > 1 && words.join("-").length > 16) words.pop();
  return words.join("-");
};
// A tab names its screen with short titles: before a colon, or cut at a whole word near 18 characters.
const shortTitle = (title, afterColon = false) => {
  const part = (title.match(/\s*\(\d\/\d\)$/) || [""])[0];
  const base = title.slice(0, title.length - part.length);
  const head = (afterColon && base.includes(":") ? base.split(":").slice(1).join(":") : base.split(":")[0]).trim();
  let out = [];
  if (head.length <= 24) out = head.split(" ");
  else for (const w of head.split(" ")) { if ([...out, w].join(" ").length > 24) break; out.push(w); }
  while (out.length > 1 && STOP.has(out[out.length - 1].toLowerCase().replace(/[,;.]$/, ""))) out.pop();
  const txt = (out.join(" ") || head.slice(0, 24)).replace(/[,;.:]+$/, "");
  return txt.charAt(0).toUpperCase() + txt.slice(1) + part;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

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
const isEntry = (blocks, i) => blocks[i].t === "h3" && links(blocks[i].text).length > 0 && blocks[i + 1]?.t === "p";
const hasEntries = (blocks) => blocks.some((_, i) => isEntry(blocks, i));
// A list of projects with screenshots becomes a desk of viewers (only when it shows several of them).
const projItems = (blocks) => blocks.find((b) => b.t === "ul" && b.items.filter((it) => links(it).some((l) => IMAGES[unPt(l.url)])).length >= 3);

// Splits a section into parts: leading blocks, then one part per plain (non-entry) h3.
function parts(blocks) {
  const out = [{ title: null, blocks: [] }];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.t === "h3" && !isEntry(blocks, i)) { out.push({ title: plain(b.text), blocks: [] }); continue; }
    out[out.length - 1].blocks.push(b);
  }
  return out.filter((p) => p.title || p.blocks.length);
}

// One listing for the seeded terminal and for `ls`: newest start year first, showing that year.
function listing(content, lang, kind) {
  const pre = lang === "pt" ? "/pt" : "";
  return Object.values(content.pages)
    .filter((p) => p.lang === lang && p.slug.startsWith(`${pre}/${kind}/`))
    .map((p) => {
      const meta = p.intro.find((x) => x.t === "p" && metaFields(x.text));
      const period = meta ? metaFields(meta.text).find((x) => /^(Period|Período|Year|Ano|When|Quando)/i.test(x.label))?.value || "" : "";
      const start = (period.match(/\b(19|20)\d\d\b/) || [""])[0];
      // One name per case everywhere (menu, next, featured): the page's own H1.
      return { p, start, short: plain(p.h1) };
    })
    .sort((a, b) => kind === "projects"
      ? order(a.p.slug) - order(b.p.slug)
      : (Number(b.start) || 0) - (Number(a.start) || 0) || a.p.slug.localeCompare(b.p.slug));
  // Projects follow the order of the Projects page itself.
  function order(slug) {
    const index = content.pages[`${pre}/projects`];
    const seen = [...JSON.stringify(index?.sections || []).matchAll(/\(\/(?:pt\/)?projects\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
    const at = seen.indexOf(fileName(slug));
    return at < 0 ? 999 : at;
  }
}

// ---------------------------------------------------------------- screens: which sections share a desktop
// Budgets are for a 1440x900 desk; a smaller screen gets proportionally less per desk (f).
const LIMIT = 2400, HERO_LIMIT = 2400, LONELY = 900, JOIN_MAX = 3400, BIG = 2000;
const deskFactor = () => Math.round(clamp((innerWidth * innerHeight) / (1440 * 900), 0.6, 1.3) * 10) / 10;
function kindOf(s) {
  if (s.blocks.filter((b) => b.t === "quote").length > 1) return "reviews";
  if (projItems(s.blocks)) return "showcase";
  if (parts(s.blocks).filter((p) => p.title).length >= 3) return "parts";
  if (s.blocks.filter((b) => b.t === "code").length > 1) return "install";
  if (hasEntries(s.blocks)) return "folder";
  return "doc";
}
function buildScreens(page, heroSolo, f = 1, vis = [], hasNext = false) {
  const secs = page.sections.map((s) => {
    const sv = vis.filter((v) => v.sec === s.id);
    return { ...s, kind: kindOf(s), vis: sv, w: weight(s.blocks) + sv.reduce((a, v) => a + VW[v.kind], 0) };
  });
  // A long folder becomes two screens when the desk is small: half the entries each, the lead text on the first.
  const split = [];
  for (const s of secs) {
    const entries = s.kind === "folder" ? s.blocks.filter((_, i) => isEntry(s.blocks, i)).length : 0;
    if (entries < 6 || s.w <= 3800 * f) { split.push(s); continue; }
    const cut = s.blocks.findIndex((_, i) => isEntry(s.blocks, i) && s.blocks.slice(0, i).filter((__, j) => isEntry(s.blocks, j)).length === Math.floor(entries / 2)); // the lead text sits on the first half
    split.push({ ...s, title: `${s.title} (1/2)`, blocks: s.blocks.slice(0, cut), w: weight(s.blocks.slice(0, cut)), part: 1 },
      { ...s, id: `${s.id}-2`, title: `${s.title} (2/2)`, blocks: s.blocks.slice(cut), w: weight(s.blocks.slice(cut)), part: 2, vis: [] });
  }
  secs.splice(0, secs.length, ...split);
  const solo = (s) => s.part || s.kind === "parts" || s.kind === "showcase" || s.kind === "install" || s.w > BIG * f || (s.kind === "reviews" && s.blocks.filter((b) => b.t === "quote").length > 3);
  const list = [{ id: "top", hero: true, secs: [], w: weight(page.intro) + vis.filter((v) => v.sec === "top").reduce((a, v) => a + VW[v.kind], 0), solo: heroSolo }];
  for (const s of secs) {
    const cur = list[list.length - 1];
    const lim = (cur.hero ? HERO_LIMIT : LIMIT) * f;
    // A desk holds at most 4 windows (a visual is a window too).
    const winsOf = (sc) => sc.secs.reduce((a, x) => a + 1 + x.vis.length, 0);
    const freeRel = hasNext && /^(related|relacionados)$/.test(s.id) && s === secs[secs.length - 1] && !cur.hero;
    if (freeRel || (!solo(s) && !cur.solo && !(cur.hero && s.vis.length) && cur.secs.length < (cur.hero ? 1 : 3) && winsOf(cur) + 1 + s.vis.length <= 4 && cur.w + s.w <= lim)) { cur.secs.push(s); cur.w += s.w; }
    else list.push({ id: s.id, secs: [s], w: s.w, solo: solo(s) });
  }
  // A short section left alone joins a neighbor that is only text, so no screen is one small window.
  for (let i = list.length - 1; i > 0; i--) {
    const sc = list[i];
    if (sc.secs.length !== 1 || sc.w >= LONELY * f || sc.solo) continue;
    const wins = (x) => x.secs.reduce((a, y) => a + 1 + y.vis.length, 0);
    const ok = (n) => n && !n.hero && wins(n) + wins(sc) <= 4 && n.secs.every((x) => x.kind === "doc" || x.kind === "folder") && n.w + sc.w <= JOIN_MAX * f;
    const prev = list[i - 1], next = list[i + 1];
    const into = ok(prev) ? prev : ok(next) ? next : null;
    if (!into) continue;
    if (into === prev) into.secs.push(...sc.secs); else { into.secs.unshift(...sc.secs); into.id = sc.id; }
    into.w += sc.w; into.solo = false;
    list.splice(i, 1);
  }
  // The last screen of a case also shows next.md, which carries the Related links (no window of their own).
  const last = list[list.length - 1];
  const rel = hasNext && last.secs[last.secs.length - 1];
  if (rel && /^(related|relacionados)$/.test(rel.id) && !rel.vis.length) rel.intoNext = true;
  // Related alone on the last screen would leave next.md by itself under a tab with no name:
  // the previous screen hands down its last section, so the last desk has a document beside next.md.
  if (hasNext && last.secs.every((x) => x.intoNext) && list.length > 1) {
    const prev = list[list.length - 2];
    if (!prev.hero && !prev.solo && prev.secs.length > 1) {
      const moved = prev.secs.pop();
      prev.w -= moved.w;
      last.secs.unshift(moved); last.w += moved.w; last.id = moved.id;
    }
  }
  const winsLast = last.secs.reduce((a, x) => a + (x.intoNext ? 0 : 1) + x.vis.length, 0);
  if (hasNext && !last.hero && winsLast > 3) {
    // The last real section moves down together with Related (which lives in next.md): never Related alone.
    const at = last.secs.map((x) => !x.intoNext).lastIndexOf(true);
    if (at > 0) {
      const moved = last.secs.splice(at);
      const w = moved.reduce((a, x) => a + x.w, 0);
      last.w -= w;
      list.push({ id: moved[0].id, secs: moved, w, solo: false });
    }
  }
  return list;
}

// ---------------------------------------------------------------- window manager (one per screen)
const WM = createContext(null);
const EMPTY = { front: null, shade: {}, max: null, closed: [], pos: {}, wins: {} };
function useWindowManager(on) {
  const [st, setSt] = useState(EMPTY);
  useEffect(() => {
    if (on) return undefined;
    const t = setTimeout(() => setSt((s) => ({ ...EMPTY, wins: s.wins })), 240); // after the exit, windows go home
    return () => clearTimeout(t);
  }, [on]);
  const api = useMemo(() => ({
    unregister: (id) => setSt((s) => { if (!s.wins[id]) return s; const wins = { ...s.wins }; delete wins[id]; return { ...s, wins }; }),
    register: (id, title, order, lead) => setSt((s) => (s.wins[id]?.title === title && s.wins[id]?.lead === lead ? s : { ...s, wins: { ...s.wins, [id]: { title, order, lead } } })),
    front: (id) => setSt((s) => (s.front === id ? s : { ...s, front: id })),
    // Shaded and maximized exclude each other: maximizing opens a shaded window, shading a maximized one restores it.
    shade: (id) => setSt((s) => ({ ...s, shade: { ...s.shade, [id]: !s.shade[id] }, max: s.max === id ? null : s.max, front: id })),
    max: (id) => setSt((s) => ({ ...s, max: s.max === id ? null : id, shade: { ...s.shade, [id]: false }, front: id })),
    close: (id) => {
      setSt((s) => ({ ...s, closed: [...s.closed, id], max: s.max === id ? null : s.max, front: s.front === id ? null : s.front }));
      requestAnimationFrame(() => document.querySelector(".screen.is-on .shelf button:last-child")?.focus());
    },
    reopen: (id) => setSt((s) => ({ ...s, closed: s.closed.filter((x) => x !== id), front: id })),
    move: (id, xy) => setSt((s) => ({ ...s, pos: { ...s.pos, [id]: xy } })),
  }), []);
  return [st, api];
}

// Fits a desktop in its screen: first by scaling it down (up to 20%) when it barely overflows,
// then by capping the windows that are really long, which scroll inside. Never a scroll of a few lines.
const FLOOR = 0.88; // reading floor: 14 px body text never goes below ~12 px
function fitDesk(desk) {
  if (!desk) return 1;
  const screen = desk.parentElement;
  const H = desk.clientHeight ? screen.clientHeight - (desk.offsetTop || 0) : 0;
  const W = screen.clientWidth;
  if (!H || !W) return 1;
  const mobile = matchMedia(MOBILE).matches;
  const wins = [...desk.querySelectorAll(".win")];
  const bodyOf = (w) => w.querySelector(".win__body");
  const chromeOf = (w, b) => b.offsetTop + (w.querySelector("footer")?.offsetHeight || 0) + 2;
  const apply = (s) => {
    desk.style.width = s < 1 ? `${W / s}px` : "";
    desk.style.height = s < 1 ? `${H / s}px` : "";
    desk.style.transform = s < 1 ? `scale(${s})` : "";
    desk.dataset.scale = String(s);
  };
  const free = () => wins.forEach((w) => { const b = bodyOf(w); if (b && !w.dataset.fixed) { b.style.maxHeight = ""; delete b.dataset.scroll; } });
  // How tall the desk's content is: the lowest window bottom (layout boxes, not the clipped insides).
  const need = () => Math.max(0, ...wins.filter((w) => !w.classList.contains("is-max") && w.offsetParent).map((w) => w.offsetTop + w.offsetHeight));
  free();
  delete desk.dataset.flat;
  apply(1);
  let s = 1;
  // The largest scale (down to the reading floor) at which the desk fits; text reflows as the desk widens,
  // so this is a search, not a ratio. A little slack so it never ends in a scroll of a few pixels.
  const fits = (x) => { apply(x); free(); return need() <= H / x - 8; };
  const shrink = () => {
    if (fits(1)) { s = 1; return; }
    if (!fits(FLOOR)) { s = FLOOR; return; }
    let lo = FLOOR, hi = 1;
    for (let k = 0; k < 6; k++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    s = lo; apply(s); free();
  };
  if (!mobile) {
    shrink();
    // Still over at the reading floor: the cascade offsets go first (they are decoration), then windows scroll.
    if (need() > H / s + 1) { desk.dataset.flat = ""; shrink(); }
  }
  const h = H / s;
  desk.style.removeProperty("--step");
  const cols = desk.querySelectorAll(".col").length;
  if (!mobile && s === 1 && cols > 1) {
    const n = need();
    if (n < h * 0.72) desk.style.setProperty("--step", `${Math.round(Math.min(96, (h - n) / cols))}px`);
  }
  // Windows that fill the desk (maximized, or the one on a phone) get the whole height.
  wins.filter((w) => w.classList.contains("is-max")).forEach((w) => {
    const b = bodyOf(w); if (b) { b.style.maxHeight = `${Math.max(80, w.clientHeight - chromeOf(w, b))}px`; if (b.scrollHeight > b.clientHeight + 2) b.dataset.scroll = "more"; }
  });
  if (mobile) {
    wins.filter((w) => w.classList.contains("is-front")).forEach((w) => {
      const b = bodyOf(w); if (!b) return;
      b.style.maxHeight = `${Math.max(80, H - chromeOf(w, b))}px`;
      if (b.scrollHeight > b.clientHeight + 2) b.dataset.scroll = "more";
    });
    return s;
  }
  const gap = parseFloat(getComputedStyle(desk).rowGap) || 16;
  for (const col of desk.querySelectorAll(".col")) {
    const ws = [...col.children].filter((w) => w.classList.contains("win") && !w.classList.contains("is-max"));
    if (!ws.length) continue;
    let budget = h - col.offsetTop - gap * (ws.length - 1);
    const flex = [];
    for (const w of ws) {
      const b = bodyOf(w);
      if (!b || w.classList.contains("is-shaded") || w.dataset.fixed) { budget -= w.offsetHeight; continue; }
      budget -= chromeOf(w, b);
      flex.push({ b, n: b.scrollHeight });
    }
    if (flex.reduce((a, f) => a + f.n, 0) <= budget) continue;
    flex.sort((a, b) => a.n - b.n);
    let left = flex.length;
    for (const f of flex) {
      const share = budget / left;
      if (f.n <= share) { budget -= f.n; left--; continue; }
      f.b.style.maxHeight = `${Math.max(96, Math.floor(share))}px`;
      f.b.dataset.scroll = "more";
      budget -= share; left--;
    }
  }
  // The estimate above is conservative (overlaps, negative margins): give back any cap the desk does not need.
  for (const b of desk.querySelectorAll('.win__body[data-scroll="more"]')) {
    const was = b.style.maxHeight;
    b.style.maxHeight = "";
    if (need() <= h) delete b.dataset.scroll; else b.style.maxHeight = was;
  }
  return s;
}

// ---------------------------------------------------------------- blocks (window bodies)
function Actions({ text, ui }) {
  const all = links(text);
  const internal = all.filter((l) => l.url.startsWith("/"));
  const mail = all.find((l) => l.url.startsWith("mailto:"));
  const rest = all.filter((l) => !l.url.startsWith("/") && l !== mail);
  const first = !internal.length && !mail ? rest.shift() : null;
  return html`<div className="actions">
    ${internal.map((l, i) => html`<${Button} key=${l.url} href=${href(l.url)} variant=${i === 0 ? "primary" : "outline"}>${stripEmoji(l.label)}<//>`)}
    ${first && html`<${Button} variant="primary" href=${href(first.url)} target=${isExternal(first.url) ? "_blank" : undefined} rel=${isExternal(first.url) ? "noopener" : undefined}>${stripEmoji(first.label)}<//>`}
    ${mail && !internal.length && html`<${Button} variant="primary" href=${mail.url}>${ui.email}<//>`}
    ${mail && html`<${CopyField} className="mail" value=${mail.url.replace(/^mailto:/, "")} copyLabel=${ui.copy} copiedLabel=${ui.copied} />`}
    <span className="actions__links">${rest.map((l, i) => html`<${React.Fragment} key=${l.url}>${i ? " · " : ""}<${Link} href=${href(l.url)} external=${isExternal(l.url)}>${stripEmoji(l.label)}<//><//>`)}</span>
  </div>`;
}

function Para({ text, k, ui }) {
  if (isActionRow(text)) return html`<${Actions} text=${text} ui=${ui} />`;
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

function Entry({ head, body, k, compact }) {
  const [desc, ...meta] = body.split("\n");
  if (compact) {
    const proof = desc.split(/(?<=\.)\s+/).filter((x) => /\d/.test(plain(x))).pop();
    return html`<article className="file">
    <${FileIcon} size=${18} className="file__icon" />
    <div><h2 className="file__title">${inline(head, k)}</h2>${proof ? html`<p className="p file__proof">${inline(proof, `${k}p`)}</p>` : null}${meta.length ? html`<p className="file__meta">${inline(meta.join(" "), `${k}m`)}</p>` : null}</div>
  </article>`;
  }
  return html`<article className="file">
    <${FileIcon} size=${18} className="file__icon" />
    <div><h3 className="file__title">${inline(head, k)}</h3>
      <p className="p">${inline(desc, `${k}d`)}</p>
      ${meta.length ? html`<p className="file__meta">${inline(meta.join(" "), `${k}m`)}</p>` : null}</div>
  </article>`;
}

function Blocks({ blocks, k = "b", ui }) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], key = `${k}${i}`;
    if (b.t === "h3") {
      if (isEntry(blocks, i)) {
        const run = [];
        while (i < blocks.length && isEntry(blocks, i)) { run.push(html`<${Entry} key=${`${k}${i}`} k=${`${k}${i}`} head=${blocks[i].text} body=${blocks[i + 1].text} />`); i += 2; }
        i--;
        out.push(html`<div key=${key} className="files">${run}</div>`);
        continue;
      }
      out.push(html`<h3 key=${key} className="h3">${inline(b.text, key)}</h3>`);
    } else if (b.t === "p") out.push(html`<${Para} key=${key} k=${key} text=${b.text} ui=${ui} />`);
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
// A window: powers on with the CRT reveal, comes to the front on click or focus, drags by its title bar
// on a desktop pointer, shades (_), maximizes (□) and closes (×). Everything resets when the screen changes.
// fixedSize: a window whose content has its own size (a photo, an image) cannot be maximized; □ is disabled.
function Win({ id, title, order = 0, lead, flush, fixed, fixedSize, footer, className = "", children }) {
  const { st, api, on, ui, frontId } = useContext(WM);
  useLayoutEffect(() => { api.register(id, title, order, !!lead); }, [id, title, order, lead]);
  useLayoutEffect(() => () => api.unregister(id), [id]);
  if (st.closed.includes(id)) return null;
  const front = frontId === id;
  const shaded = !!st.shade[id], maxed = st.max === id;
  const pos = st.pos[id];

  const drag = (e) => {
    if (e.button !== 0 || e.target.closest("button, a, input") || maxed || !matchMedia(DRAG).matches) return;
    const bar = e.currentTarget;
    const el = bar.closest(".win"), desk = el.closest(".desk");
    const s = Number(desk.dataset.scale) || 1;
    const r = el.getBoundingClientRect(), d = desk.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY, ox: pos?.x || 0, oy: pos?.y || 0 };
    const lim = { x0: (d.left - r.left) / s, x1: (d.right - r.right) / s, y0: (d.top - r.top) / s, y1: (d.bottom - r.top - 48) / s };
    let last = { x: start.ox, y: start.oy };
    bar.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    api.front(id);
    const move = (ev) => {
      last = { x: start.ox + clamp((ev.clientX - start.x) / s, lim.x0, lim.x1), y: start.oy + clamp((ev.clientY - start.y) / s, lim.y0, lim.y1) };
      el.style.translate = `${last.x}px ${last.y}px`;
    };
    const up = () => {
      bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); bar.removeEventListener("pointercancel", up);
      el.classList.remove("is-dragging");
      api.move(id, last);
    };
    bar.addEventListener("pointermove", move); bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
  };

  const controls = html`<span className="wctl">
    <${IconButton} size="sm" variant="ghost" label=${`${shaded ? ui.unmin : ui.min}: ${title}`} pressed=${shaded} icon=${html`<${MinusIcon} />`} onClick=${() => api.shade(id)} />
    <${IconButton} size="sm" variant="ghost" label=${`${maxed ? ui.restore : ui.max}: ${title}`} pressed=${maxed} icon=${html`<${SquareIcon} />`} disabled=${!!fixedSize} onClick=${() => api.max(id)} />
    <${IconButton} size="sm" variant="ghost" label=${`${ui.close}: ${title}`} icon=${html`<${XIcon} />`} onClick=${() => api.close(id)} />
  </span>`;

  return html`<${Reveal} effect="crt" shown=${REDUCED || on} repeat=${true} delay=${REDUCED ? 0 : 70 + Math.min(order * 55, 165)}
      className=${"win " + (front ? "is-front " : "") + (shaded ? "is-shaded " : "") + (maxed ? "is-max " : "") + className}
      data-fixed=${fixed ? "1" : undefined} data-win=${id}
      style=${pos ? { translate: `${pos.x}px ${pos.y}px` } : undefined}
      onPointerDown=${() => api.front(id)} onFocusCapture=${(e) => { if (e.target.tabIndex >= 0) api.front(id); }}>
    <${Window} title=${title} active=${front} flush=${true} footer=${shaded ? null : footer} aside=${controls}
        titlebarProps=${{ dots: false, flush: true, className: "win__bar", onPointerDown: drag }}>
      <div className=${"win__body" + (flush ? " win__body--flush" : "")} hidden=${shaded}
          onScroll=${(e) => { const b = e.currentTarget; if (!b.dataset.scroll) return; b.dataset.scroll = b.scrollTop + b.clientHeight >= b.scrollHeight - 2 ? "end" : "more"; }}>${children}</div>
    <//>
  <//>`;
}

function Viewer({ id, src, fit = "cover", name, caption, text, order, className = "", ratio = true }) {
  const { refit } = useContext(WM);
  return html`<${Win} id=${id} title=${name} order=${order} flush=${true} fixed=${true} fixedSize=${true} className=${"win--viewer " + className}
    footer=${caption ? html`<span className="viewer__cap">${caption}</span>` : null}>
    <img className=${"viewer__img" + (ratio ? " viewer__img--frame" : "")} data-fit=${fit} src=${src} alt=${name.replace(/\.png$/, "")} loading="lazy" onLoad=${refit} />
    ${text ? html`<p className="p viewer__text">${text}</p>` : null}
  <//>`;
}

function Shell({ id, content, page, ui, order, seed, className = "" }) {
  const [lines, setLines] = useState(seed);
  useEffect(() => setLines(seed), [seed]);
  const lang = page.lang;
  const rows = (kind) => listing(content, lang, kind).map(({ p, start }) => ({
    id: `${p.slug}-${Math.random()}`, kind: "output",
    content: html`<span className="ls">${start ? html`<span className="ls__year">${start} </span>` : null}<${Link} href=${href(p.slug)}>${fileName(p.slug)}<//></span>`,
  }));
  const run = (raw) => {
    const cmd = raw.trim();
    const [verb = "", ...rest] = cmd.split(/\s+/);
    const v = verb.toLowerCase();
    const arg = rest.join(" ").toLowerCase().replace(/^~?\/?/, "").replace(/\/$/, "");
    const say = (out) => setLines((l) => [...l, { id: `c${l.length}-${Date.now()}`, kind: "command", content: cmd }, ...out.map((o, i) => (o.id ? o : { id: `o${l.length}-${i}-${Date.now()}`, kind: "output", content: o }))]);
    const err = (text) => say([{ id: `e${Date.now()}`, kind: "error", content: text }]);
    const go = (slug) => { say([`${ui.opening} ${unPt(slug)}…`]); setTimeout(() => { location.href = href(slug); }, 250); };
    const base = lang === "pt" ? "/pt" : "";
    if (!v) return;
    if (v === "clear") return setLines([]);
    if (v === "help") return say([ui.help]);
    if (v === "whoami") return say([plain(content.pages[base || "/"].h1), `${ui.openAbout}`]);
    if (v === "ls") return say(arg.startsWith("proj") ? rows("projects") : rows("work"));
    if (v === "contact" || v === "email" || v === "mail") return say([html`<${Link} href="mailto:niloodev@gmail.com">niloodev@gmail.com<//>`]);
    if (v === "pt" || v === "en") return go(v === "pt" ? (unPt(page.slug) === "/" ? "/pt" : `/pt${unPt(page.slug)}`) : unPt(page.slug));
    if (["open", "cd", "cat"].includes(v)) {
      if (!arg) return err(`${v}: ${ui.tryHelp}`);
      if (/^(about|sobre)/.test(arg)) return go(`${base}/about`);
      if (/^(work|cases)$/.test(arg)) return go(`${base}/work`);
      if (/^(projects|projetos)$/.test(arg)) return go(`${base}/projects`);
      const target = Object.values(content.pages).find((p) => p.lang === lang && /\/(work|projects)\//.test(p.slug) && fileName(p.slug).includes(arg.split("/").pop()));
      return target ? go(target.slug) : err(`${v}: ${arg}: ${ui.noFile}. ${ui.tryLs}`);
    }
    err(`${ui.notFound}: ${verb}. ${ui.tryHelp}`);
  };
  return html`<${Win} id=${id} title=${`${ui.terminal}: niloo:~`} order=${order} flush=${true} fixed=${true} className=${"win--term " + className}>
    <${Terminal} prompt="niloo:~$" lines=${lines} onCommand=${run} label=${ui.termLabel} maxHeight="17rem" />
  <//>`;
}

const sectionHead = (s) => html`<${Heading} level=${2} size="md" className="h2" id=${`${s.id}-h`} tabIndex="-1">${s.title}<//>`;

// ---------------------------------------------------------------- visuals (design/VISUALS-STUDY.md)
// A drawn flow: boxes with the panel material and connectors from the package's icons. The gate step
// (a person, or the authority that decides) is lit. Read as an ordered list; vertical in narrow windows.
function FlowBox({ n, lang }) {
  return html`<div className=${"flow__box" + (n.gate ? " is-gate" : "")}>
    <strong className="flow__label">${n.gate ? html`<${UserIcon} size=${14} className="flow__icon" />` : null}${L(n.label, lang)}</strong>
    ${n.sub ? html`<span className="flow__sub">${L(n.sub, lang)}</span>` : null}
  </div>`;
}
function Flow({ v, lang }) {
  return html`<figure className=${"flow" + (v.nodes.length >= 5 ? " flow--many" : "")}>
    <ol className="flow__steps">
      ${v.nodes.map((n, i) => html`<li key=${i} className="flow__step">
        ${i > 0 ? html`<span className="flow__link" aria-hidden="true"><${ChevronRightIcon} size=${16} /></span>` : null}
        ${n.fork
          ? html`<ul className="flow__fork">${n.fork.map((x, j) => html`<li key=${j}><${FlowBox} n=${x} lang=${lang} /></li>`)}</ul>`
          : html`<${FlowBox} n=${n} lang=${lang} />`}
      </li>`)}
    </ol>
    ${v.caption ? html`<figcaption className="vis__caption">${L(v.caption, lang)}</figcaption>` : null}
  </figure>`;
}
// Numbers read as a file, not a dashboard: one row each, a dotted leader, the value at the right; one lit.
function Report({ rows, lang }) {
  return html`<dl className="report">${rows.map((r, i) => html`<div key=${i} className=${"report__row" + (r.lit ? " is-lit" : "")}>
    <dt className="report__label">${L(r.label, lang)}</dt><span className="report__dots" aria-hidden="true"></span><dd className="report__value">${L(r.value, lang)}</dd>
  </div>`)}</dl>`;
}
// Same-scale ratios (before and after, measured against a budget): one meter per row, the point lit.
function Meters({ v, lang }) {
  return html`<div className="meters">
    ${v.items.map((it, i) => html`<div key=${i} className=${"meters__row" + (!it.lit && v.items.some((x) => x.lit) ? " is-dim" : "")}>
      <${ProgressBar} value=${it.value} max=${it.max} label=${L(it.label, lang)} valueText=${L(it.text, lang)} size="md" tone=${!it.lit && v.items.some((x) => x.lit) ? "neutral" : undefined} />
    </div>`)}
  </div>`;
}
// One whole in a few parts: a segmented bar with the amount on each block and a legend of names.
// Steps of the accent, strongest first (a single hue: the parts are one whole, not rival series).
const shade = (i, n) => `${Math.round(100 - (i * 64) / Math.max(1, n - 1))}%`;
function Split({ v, lang }) {
  const total = v.parts.reduce((a, p) => a + p.value, 0);
  return html`<figure className="split">
    <figcaption className="split__total">${L(v.label, lang)}</figcaption>
    <div className="split__bar" aria-hidden="true">${v.parts.map((p, i) => html`<span key=${i} className="split__part" style=${{ flexGrow: p.value, "--k": shade(i, v.parts.length) }}>${p.value / total >= 0.08 ? p.value : ""}</span>`)}</div>
    <ul className="split__legend">${v.parts.map((p, i) => html`<li key=${i}><span className="split__key" style=${{ "--k": shade(i, v.parts.length) }} aria-hidden="true"></span><strong>${p.value}</strong> ${L(p.label, lang)}</li>`)}</ul>
  </figure>`;
}
function Bars({ v, lang, ui }) {
  return html`<figure className="bars">
    <p className="vis__lead">${L(v.title, lang)}</p>
    <${BarChart} title=${L(v.title, lang)} hideTitle=${true} direction="row" showValues=${true} categories=${v.categories.map((c) => L(c, lang))}
      series=${[{ label: L(v.title, lang), values: v.values }]} formatValue=${(x) => `${String(x).replace(".", lang === "pt" ? "," : ".")} MB`} showTable=${ui.showTable} showChart=${ui.showChart} />
    ${v.caption ? html`<figcaption className="vis__caption">${L(v.caption, lang)}</figcaption>` : null}
  </figure>`;
}
// The trajectory from the copy itself: each paragraph's bold lead-in is a stop on the timeline.
function Trajectory({ s }) {
  const leads = s.blocks.flatMap((b) => (b.t === "p" ? [b.text] : b.t === "ul" ? b.items : [])).filter((x) => /^\*\*[^*]+\*\*/.test(x));
  const stops = leads.map((text) => {
    const m = text.match(/^\*\*([^:*]+):\s*([^*]+?)\.?\*\*/);
    return m ? { when: m[1], what: m[2] } : { when: plain(text.match(/^\*\*([^*]+)\*\*/)[1]), what: "" };
  });
  return html`<${Timeline} className="trajectory">${stops.map((x, i) => html`<${TimelineItem} key=${i}>
    <span className="trajectory__when">${x.when}</span><span className="trajectory__what">${inline(x.what, `tl${i}`)}</span>
  <//>`)}<//>`;
}
function VisualWin({ v, s, lang, ui, order }) {
  const body = v.kind === "flow" ? html`<${Flow} v=${v} lang=${lang} />`
    : v.kind === "report" ? html`<${React.Fragment}><${Report} rows=${v.rows} lang=${lang} />${v.caption ? html`<p className="vis__caption">${L(v.caption, lang)}</p>` : null}<//>`
    : v.kind === "meters" ? html`<${React.Fragment}>${v.caption ? html`<p className="vis__lead">${L(v.caption, lang)}</p>` : null}<${Meters} v=${v} lang=${lang} />${v.split ? html`<${Split} v=${v.split} lang=${lang} />` : null}<//>`
    : v.kind === "split" ? html`<${React.Fragment}><${Split} v=${v} lang=${lang} />${v.rows ? html`<${Report} rows=${v.rows} lang=${lang} />` : null}${v.caption ? html`<p className="vis__caption">${L(v.caption, lang)}</p>` : null}<//>`
    : v.kind === "bars" ? html`<${Bars} v=${v} lang=${lang} ui=${ui} />`
    : v.kind === "timeline" ? html`<${Trajectory} s=${s} />`
    : null;
  return html`<${Win} id=${`${s.id}-${v.key}`} title=${v.file} order=${order} className=${"win--vis win--vis-" + v.kind}>${body}<//>`;
}

// ---------------------------------------------------------------- section windows
// Each section renders as windows inside one column; "parts", "reviews" and "showcase" take the desk.
function DocWin({ s, ui, order, folder, wide, lead }) {
  const title = folder ? `${shortName(s.id)}/` : `${shortName(s.id)}.md`;
  return html`<${Win} id=${s.id} title=${title} order=${order} lead=${lead ?? order === 0} className=${wide ? "win--wide" : ""}>
    ${sectionHead(s)}<${Blocks} blocks=${s.blocks} k=${s.id} ui=${ui} />
  <//>`;
}

function PartsDesk({ s, ui, lang }) {
  const { api, refit } = useContext(WM);
  const ps = parts(s.blocks);
  const lead = ps[0].title ? null : ps[0];
  const items = ps.filter((p) => p.title);
  const [sel, setSel] = useState(0);
  const open = (i) => {
    setSel(i);
    api.front(`${s.id}-doc`);
    requestAnimationFrame(() => { const b = document.querySelector(`[data-win="${s.id}-doc"] .win__body`); if (b) b.scrollTop = 0; refit(); });
  };
  const pager = html`<span className="pager">
    <${Button} size="sm" variant="ghost" disabled=${sel === 0} onClick=${() => open(sel - 1)}><${ChevronLeftIcon} size=${14} /> ${ui.prevPart}<//>
    <span className="pager__count">${sel + 1} ${ui.of} ${items.length}</span>
    <${Button} size="sm" variant="ghost" disabled=${sel === items.length - 1} onClick=${() => open(sel + 1)}>${ui.nextPart} <${ChevronRightIcon} size=${14} /><//>
  </span>`;
  return html`
    <div className="col col--folder">
      <${Win} id=${`${s.id}-folder`} title=${`${shortName(s.id)}/`} order=${0}>
        ${sectionHead(s)}
        ${lead && html`<${Blocks} blocks=${lead.blocks} k=${`${s.id}l`} ui=${ui} />`}
        <ul className="tree" role="list">
          ${items.map((p, i) => html`<li key=${i}><button type="button" className=${"tree__item" + (i === sel ? " is-on" : "")} aria-current=${i === sel ? "true" : undefined} onClick=${() => open(i)}>
            <${FileIcon} size=${16} className="tree__icon" /><span>${p.title}</span>${(s.vis || []).some((v) => v.part === i + 1) ? html`<span className="tree__vis">${(s.vis || []).find((v) => v.part === i + 1).file}</span>` : null}</button></li>`)}
        </ul>
      <//>
    </div>
    <div className="col col--doc">
      <${Win} id=${`${s.id}-doc`} title=${`${shortName(s.id)}/${String(sel + 1).padStart(2, "0")}.md`} order=${1} lead=${true} footer=${pager}>
        <div className="parts-doc">${items.map((p, i) => html`<article key=${i} className=${i === sel ? "is-on" : ""} aria-hidden=${i !== sel ? "true" : undefined} inert=${i !== sel ? true : undefined}>
          <h3 className="h3 h3--win">${p.title}</h3><${Blocks} blocks=${p.blocks} k=${`${s.id}${i}`} ui=${ui} />
        </article>`)}</div>
      <//>
      ${(s.vis || []).filter((v) => !v.part || v.part === sel + 1).map((v, i) => html`<${VisualWin} key=${v.key} v=${v} s=${s} lang=${lang} ui=${ui} order=${2 + i} />`)}
    </div>`;
}

function ReviewWins({ s, ui, stagger }) {
  const quotes = s.blocks.filter((b) => b.t === "quote");
  const rest = s.blocks.filter((b) => b.t !== "quote");
  const wins = quotes.map((q, i) => {
    const who = plain(q.lines.find((l) => /^\*\*/.test(l)) || "").split(/[,(]/)[0].trim();
    return html`<${Win} key=${i} id=${`${s.id}-${i}`} title=${`reviews/${slugify(who.split(" ")[0] || `review-${i + 1}`)}.txt`} order=${i} lead=${i === 0}>
      ${i === 0 ? sectionHead(s) : null}<${Quote} k=${`${s.id}q${i}`} lines=${q.lines} />
      ${i === quotes.length - 1 && rest.length ? html`<${Blocks} blocks=${rest} k=${`${s.id}r`} ui=${ui} />` : null}
    <//>`;
  });
  if (!stagger) return html`<div className="col">${wins}</div>`;
  return html`<div className="col">${wins.filter((_, i) => i % 2 === 0)}</div><div className="col" style=${{ "--i": 1 }}>${wins.filter((_, i) => i % 2 === 1)}</div>`;
}

function ShowcaseCols({ s, ui, lang, lead, head }) {
  const ul = projItems(s.blocks);
  const others = s.blocks.filter((b) => b !== ul);
  const shots = ul.items.map((it, i) => {
    const l = links(it)[0];
    const img = l && IMAGES[unPt(l.url)];
    return img
      ? html`<${Viewer} key=${i} id=${`${s.id}-v${i}`} src=${img.src} fit=${img.fit} name=${`${fileName(l.url)}.png`} text=${inline(it, `${s.id}p${i}`)} order=${i + 1} />`
      : html`<${Win} key=${i} id=${`${s.id}-v${i}`} title=${l ? `${fileName(l.url)}.md` : "readme.md"} order=${i + 1}><p className="p">${inline(it, `${s.id}p${i}`)}</p><//>`;
  });
  const half = Math.ceil(shots.length / 2);
  return html`
    <div className="col col--lead">
      <${Win} id=${`${s.id}-lead`} title=${`${shortName(s.id)}/`} order=${0} lead=${true}>${head || sectionHead(s)}${lead}<${Blocks} blocks=${others} k=${`${s.id}o`} ui=${ui} /><//>
    </div>
    <div className="col" style=${{ "--i": 1 }}>${shots.slice(0, half)}</div>
    <div className="col" style=${{ "--i": 2 }}>${shots.slice(half)}</div>`;
}

// Splits sections, in order, into at most k columns with the lightest heaviest column.
function packColumns(secs, k) {
  if (secs.length <= k) return secs.map((s) => [s]);
  let best = null;
  const walk = (i, cols) => {
    if (cols.length === k - 1) {
      const all = [...cols, secs.slice(i)];
      const worst = Math.max(...all.map((c) => c.reduce((a, s) => a + s.w, 0)));
      if (!best || worst < best.worst) best = { worst, all };
      return;
    }
    for (let j = i + 1; j <= secs.length - (k - 1 - cols.length); j++) walk(j, [...cols, secs.slice(i, j)]);
  };
  walk(0, []);
  return best.all;
}

// Columns get their width from how much they hold, within limits, so nothing floats in empty space.
const colsStyle = (ws) => {
  const avg = ws.reduce((a, b) => a + b, 0) / ws.length;
  return { gridTemplateColumns: ws.map((w) => `minmax(0, ${clamp(w / avg, 0.62, 1.6).toFixed(2)}fr)`).join(" ") };
};

// The last screen of a case or project ends with a way out: the next one, and the email.
function NextWin({ next, ui, order, related }) {
  return html`<${Win} id="next" title="next.md" order=${order} className="win--next">
    ${related ? html`<${React.Fragment}><p className="next__label">${related.title}</p><${Blocks} blocks=${related.blocks} k="rel" ui=${ui} /><//>` : null}
    <p className="next__label">${next.kind === "projects" ? ui.nextProject : ui.nextCase}</p>
    <${Button} variant="primary" href=${href(next.p.slug)} className="next__go">${next.short} <${ChevronRightIcon} size=${14} /><//>
    <p className="next__label next__label--talk">${ui.talk}</p>
    <${CopyField} className="mail" value="niloodev@gmail.com" copyLabel=${ui.copy} copiedLabel=${ui.copied} />
  <//>`;
}

function SectionDesk({ sc: screen, ui, page, next }) {
  let sc = screen;
  const related = next ? sc.secs.find((x) => x.intoNext) : null;
  const nextCol = next ? html`<div className="col col--next" style=${{ "--i": 2 }}><${NextWin} next=${next} ui=${ui} order=${sc.secs.length} related=${related} /></div>` : null;
  if (related) sc = { ...sc, secs: sc.secs.filter((x) => x !== related) };
  if (sc.secs.length === 1 && !next && (!sc.secs[0].vis?.length || sc.secs[0].kind === "parts")) {
    const s = sc.secs[0];
    if (s.kind === "parts") return html`<div className="desk desk--parts"><${PartsDesk} s=${s} ui=${ui} lang=${page.lang} /></div>`;
    if (s.kind === "reviews") return html`<div className="desk desk--cols desk--two"><${ReviewWins} s=${s} ui=${ui} stagger=${true} /></div>`;
    if (s.kind === "showcase") return html`<div className="desk desk--showcase"><${ShowcaseCols} s=${s} ui=${ui} lang=${page.lang} /></div>`;
    return html`<div className="desk desk--cols desk--one"><div className="col"><${DocWin} s=${s} ui=${ui} order=${0} folder=${s.kind === "folder"} wide=${s.w > 2000 || !!s.part} /></div></div>`;
  }
  const mailAt = sc.secs.findIndex(hasMail);
  // Sections and their visuals are laid out together; a visual sits right after the section it proves.
  const items = sc.secs.flatMap((s) => [{ id: s.id, s, w: s.w - (s.vis || []).reduce((a, v) => a + VW[v.kind], 0) },
    ...(s.vis || []).map((v) => ({ id: `${s.id}-${v.key}`, s, v, w: VW[v.kind] }))]);
  const cols = packColumns(items, next ? 2 : 3);
  const ws = cols.map((c) => c.reduce((a, x) => a + x.w, 0));
  return html`<div className="desk desk--cols" style=${colsStyle(next ? [...ws, 700] : ws)}>
    ${cols.map((c, ci) => c.length === 1 && !c[0].v && c[0].s.kind === "reviews"
      ? html`<${ReviewWins} key=${c[0].id} s=${c[0].s} ui=${ui} stagger=${false} />`
      : html`<div key=${c[0].id} className="col" style=${{ "--i": ci }}>
          ${c.map((x) => {
            const i = sc.secs.indexOf(x.s);
            return x.v
              ? html`<${VisualWin} key=${x.id} v=${x.v} s=${x.s} lang=${page.lang} ui=${ui} order=${i + 1} />`
              : html`<${DocWin} key=${x.id} s=${x.s} ui=${ui} order=${i} lead=${mailAt >= 0 ? i === mailAt : i === 0} folder=${x.s.kind === "folder"} />`;
          })}
        </div>`)}
    ${nextCol}
  </div>`;
}

function HeroDesk({ sc, page, home, ui, content }) {
  const m = page.h1.match(/^(.*?) \((.*?)\), (.*)$/);
  const isAbout = /\/about$/.test(page.slug);
  const index = (/^\/(pt\/)?(work|projects)$/.exec(page.slug) || [])[2];
  const meta = page.intro.find((b) => b.t === "p" && metaFields(b.text));
  // Quick facts (About) go to a properties window at the side, the same mold as the cases.
  const factsAt = page.intro.findIndex((b) => b.t === "ul" && factItems(b.items));
  const facts = factsAt >= 0 ? page.intro[factsAt] : null;
  const factsHead = facts && /^\*\*[^*]+\*\*$/.test(page.intro[factsAt - 1]?.text || "") ? page.intro[factsAt - 1] : null;
  const body = page.intro.filter((b) => b !== meta && b !== facts && b !== factsHead);
  const img = IMAGES[unPt(page.slug)];
  const shell = home || index === "work";
  const title = home ? "whoami.txt" : `${shortName(fileName(page.slug))}.md`;
  const h1 = m
    ? html`<${Heading} level=${1} color="accent" glow=${true} className="h1 h1--split" tabIndex="-1"><span className="h1__name">${m[1]}</span><span className="h1__handle"> (${m[2]})</span><span className="sr-only">,</span> <br /><span className="h1__role">${m[3]}</span><//>`
    : html`<${Heading} level=${1} size="lg" cursor=${!shell} className="h1" tabIndex="-1">${page.h1}<//>`;
  const seed = useMemo(() => {
    if (!shell) return null;
    const n = innerHeight >= 800 ? 5 : 3;
    return [{ id: "ls", kind: "command", content: `ls ~/work | head -${n}` }, ...listing(content, page.lang, "work").slice(0, n).map(({ p, start }) => (
      { id: p.slug, kind: "output", content: html`<span className="ls">${start ? html`<span className="ls__year">${start} </span>` : null}<${Link} href=${href(p.slug)}>${fileName(p.slug)}<//></span>` })),
      { id: "hint", kind: "output", content: html`<span className="ls__hint">${ui.typeHelp}</span>` }];
  }, [page]);
  const lead = html`<${Win} id="hero" title=${title} order=${0} lead=${true} className=${"win--who" + (home ? " win--home" : "")}>
    ${h1}<div className="hero__body"><${Blocks} blocks=${body} k="intro" ui=${ui} /></div>
  <//>`;

  if (index === "projects") {
    const shots = Object.keys(IMAGES).map((slug, i) => html`<${Viewer} key=${slug} id=${`shot-${i}`} src=${IMAGES[slug].src} fit=${IMAGES[slug].fit} name=${`${fileName(slug)}.png`}
      caption=${html`<${Link} href=${href(langBase(page) + slug)}>${fileName(slug)}<//>`} order=${i + 1} />`);
    return html`<div className="desk desk--showcase">
      <div className="col col--lead">${lead}</div>
      <div className="col" style=${{ "--i": 1 }}>${shots.slice(0, 2)}</div>
      <div className="col" style=${{ "--i": 2 }}>${shots.slice(2)}</div>
    </div>`;
  }

  // Side column: photo, image, properties, featured cases, terminal. Joined sections go to the lighter column.
  const side = [];
  let sideW = 0;
  if (isAbout) { side.push(html`<${Win} key="photo" id="photo" title=${ui.photo} order=${1} flush=${true} fixedSize=${true} className="win--viewer win--photo">
      <img className="viewer__img viewer__img--square" src="assets/ezequiel-nilo-avatar.webp" alt="Ezequiel Nilo (niloodev)" /><//>`); sideW += 900; }
  if (img) { side.push(html`<${Viewer} key="img" id="img" src=${img.src} fit=${img.fit} name=${`${fileName(page.slug)}.png`} order=${1} />`); sideW += 400; }
  if (home) {
    // The home leads with the work (AI agents and MCP first); frog-ui is featured only in Projects.
    const fw = page.sections.find((x) => hasEntries(x.blocks));
    const entries = [];
    const room = 2;
    if (fw) fw.blocks.forEach((b, i) => { if (entries.length < room && isEntry(fw.blocks, i)) entries.push([b.text, fw.blocks[i + 1].text]); });
    side.push(html`<${Win} key="featured" id="featured" title="featured/" order=${1} className="win--featured"
        footer=${html`<${Link} href=${`#${fw?.id || ""}`}>${ui.allFeatured}<//>`}>
      <div className="files files--tight">${entries.map(([h, b], i) => html`<${Entry} key=${i} k=${`fe${i}`} head=${h} body=${b} compact=${true} />`)}</div>
    <//>`);
    sideW += 900;
  }
  if (meta) { side.push(html`<${Win} key="props" id="props" title=${ui.props} order=${2} className="win--props"><${Para} text=${meta.text} k="meta" ui=${ui} /><//>`); sideW += metaFields(meta.text).length * 180; }
  if (facts) { side.push(html`<${Win} key="facts" id="facts" title=${ui.props} order=${2} className="win--props"><${Blocks} blocks=${[facts]} k="facts" ui=${ui} /><//>`); sideW += facts.items.length * 180; }
  const shellWin = shell ? html`<${Shell} key="shell" id="shell" content=${content} page=${page} ui=${ui} order=${2} seed=${seed} className=${home ? "win--shell" : ""} />` : null;
  if (shell && !home) { side.push(shellWin); sideW += 700; }
  const main = home ? [lead, shellWin] : [lead];
  let mainW = weight(body);
  sc.secs.forEach((s, i) => {
    const win = html`<${DocWin} key=${s.id} s=${s} ui=${ui} order=${3 + i} folder=${s.kind === "folder"} />`;
    if (side.length && sideW < mainW) { side.push(win); sideW += s.w; } else { main.push(win); mainW += s.w; }
  });
  if (!side.length) return html`<div className="desk desk--cols desk--one"><div className="col">${main}</div></div>`;
  return html`<div className=${"desk desk--cols desk--hero" + (home ? " desk--home" : "")} style=${home ? undefined : colsStyle([mainW, sideW])}>
    <div className="col">${main}</div>
    <div className="col" style=${{ "--i": 1 }}>${side}</div>
  </div>`;
}

// One screen = one desktop with its own window manager.
function Screen({ sc, i, active, phase, resume, boot, quick, page, content, ui, home, onFocusScreen, next }) {
  const on = i === active && phase === "on";
  // A screen whose power-on has not finished leaves with a cut, never from a full-brightness frame.
  const [settled, setSettled] = useState(true);
  const count = useRef(1);
  useEffect(() => {
    if (!on) return undefined;
    if (resume || REDUCED) { setSettled(true); return undefined; }
    setSettled(false);
    const t = setTimeout(() => setSettled(true), quick ? 140 : 70 + Math.min((count.current - 1) * 55, 165) + (boot ? 560 : 320) + 20);
    return () => clearTimeout(t);
  }, [on]);
  const [st, api] = useWindowManager(on);
  const deskRef = useRef(null);
  const refit = useCallback(() => { const d = deskRef.current?.querySelector(".desk"); if (d) fitDesk(d); }, []);
  useLayoutEffect(() => { refit(); }, [st.front, st.shade, st.max, st.closed, refit]);
  useEffect(() => {
    let raf = 0;
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(refit); };
    document.fonts?.ready.then(later);
    addEventListener("resize", later);
    const mq = matchMedia(MOBILE); mq.addEventListener?.("change", later);
    return () => { removeEventListener("resize", later); mq.removeEventListener?.("change", later); cancelAnimationFrame(raf); };
  }, [refit]);
  const wins = Object.entries(st.wins).sort((a, b) => a[1].order - b[1].order);
  const visible = wins.filter(([id]) => !st.closed.includes(id));
  count.current = Math.max(1, visible.length);
  useEffect(() => {
    if (!on || !st.max) return undefined;
    const onKey = (e) => { if (e.key === "Escape") api.max(st.max); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [on, st.max]);
  const frontId = st.front || (visible.find(([, w]) => w.lead) || visible[0])?.[0];
  const ctx = useMemo(() => ({ st, api, on, ui, refit, frontId }), [st, api, on, ui, refit, frontId]);
  return html`<${WM.Provider} value=${ctx}>
    <section id=${sc.id} onFocusCapture=${onFocusScreen(i)} aria-labelledby=${sc.hero ? undefined : `${sc.secs[0].id}-h`}
        className=${"screen" + (i === active ? " is-on" : "")} ref=${deskRef}
        data-settled=${settled ? "" : undefined} data-resume=${resume && i === active ? "" : undefined} data-quick=${quick && i === active ? "" : undefined}>
      ${visible.length > 1 && html`<div className="switch" role="group" aria-label=${ui.windows}>
        ${visible.map(([id, w]) => html`<button key=${id} type="button" className=${"switch__item" + (id === frontId ? " is-on" : "")} aria-pressed=${id === frontId} onClick=${() => api.front(id)}>${w.title}</button>`)}
      </div>`}
      ${sc.hero
        ? html`<${HeroDesk} sc=${sc} page=${page} home=${home} ui=${ui} content=${content} />`
        : html`<${SectionDesk} sc=${sc} ui=${ui} page=${page} next=${next} />`}
      ${st.closed.length > 0 && html`<div className="shelf" role="group" aria-label=${ui.closed}>
        ${st.closed.map((id) => html`<${Button} key=${id} size="sm" variant="outline" onClick=${() => api.reopen(id)} aria-label=${`${ui.reopen}: ${st.wins[id]?.title || id}`}><${UndoIcon} size=${14} /> ${st.wins[id]?.title || id}<//>`)}
      </div>`}
    </section>
  <//>`;
}

// ---------------------------------------------------------------- stage
// Step of the current site (components/effects/Experience.tsx): one viewport of scroll per screen,
// the hero a bit shorter. Switching hides the old windows and powers the new ones on.
function useStage(ids, screenOfHash) {
  const count = ids.length;
  const track = useRef(null);
  const geo = useRef({ starts: [], top: 0 });
  const [active, setActive] = useState(0);
  const [target, setTarget] = useState(0);
  const [phase, setPhase] = useState("on");
  const [resume, setResume] = useState(false);
  const [boot, setBoot] = useState(true);
  const phaseRef = useRef("on"), offAt = useRef(0), offMs = useRef(160);
  const [quick, setQuick] = useState(false);
  const go = (p) => { phaseRef.current = p; setPhase(p); };
  const activeRef = useRef(0), shown = useRef(0), dir = useRef(1), timer = useRef(0), first = useRef(true), raf = useRef(0), pendingFocus = useRef(-1);
  const gesture = useRef({ last: -1e9, locked: false, acc: 0 });
  const explicit = useRef(false);
  const idsRef = useRef(ids); idsRef.current = ids;
  const hashRef = useRef(screenOfHash); hashRef.current = screenOfHash;

  const screens = () => document.querySelectorAll(".screen");
  const resetBodies = (i) => screens()[i]?.querySelectorAll(".win__body").forEach((b) => { b.scrollTop = dir.current > 0 ? 0 : b.scrollHeight; });

  const measure = useCallback(() => {
    const vh = innerHeight;
    const starts = [];
    let cursor = 0;
    for (let i = 0; i < count; i++) { starts.push(cursor); cursor += Math.round(vh * (i === 0 ? 0.85 : 1)); }
    if (track.current) track.current.style.height = `${cursor + vh}px`;
    const top = track.current ? track.current.getBoundingClientRect().top + scrollY : 0;
    geo.current = { starts, top };
  }, [count]);

  // Focus lands on the heading of the window in front (the contact on a screen that has it), else the first one.
  const focusScreen = (i) => { const sc = screens()[i]; (sc?.querySelector(".win.is-front h1, .win.is-front h2") || sc?.querySelector("h1, h2"))?.focus({ preventScroll: true }); };

  // A crossing only powers the screen off if it holds for 60 ms; an exit already running is never restarted;
  // coming back while the exit is still a bloom (< 64 ms) brings the screen back without a new power-on.
  // The tab and the hash change only when the switch is confirmed (after the 60 ms hold), never on a passing crossing.
  const confirm = (idx) => { setTarget(idx); history.replaceState(null, "", `${location.search}#${idsRef.current[idx]}`); };
  const commit = (idx) => {
    dir.current = idx >= activeRef.current ? 1 : -1;
    activeRef.current = idx;
    clearTimeout(timer.current);
    // The 60 ms hold only filters a native scroll passing a boundary (scrollbar, touch); deliberate moves go at once.
    const hold = explicit.current ? 0 : 60;
    explicit.current = false;
    if (first.current) { confirm(idx); resetBodies(idx); shown.current = idx; setActive(idx); go("on"); return; }
    if (REDUCED) {
      timer.current = setTimeout(() => { const i = activeRef.current; confirm(i); resetBodies(i); shown.current = i; setActive(i); go("on"); }, hold);
      return;
    }
    setBoot(false);
    if (idx === shown.current) {
      confirm(idx);
      if (phaseRef.current === "off") { setResume(performance.now() - offAt.current < 64); go("on"); }
      return;
    }
    // After a cut exit (paging fast), the next screen comes in with a short fade, not a full CRT flash.
    const finish = () => { const i = activeRef.current; resetBodies(i); shown.current = i; setResume(false); setQuick(offMs.current === 0); setActive(i); go("on"); };
    if (phaseRef.current === "off") { confirm(idx); timer.current = setTimeout(finish, Math.max(0, offMs.current - (performance.now() - offAt.current))); return; }
    timer.current = setTimeout(() => {
      confirm(activeRef.current);
      // Decided now, at power-off: a screen that settled during the hold leaves through the tube.
      offMs.current = document.querySelector(".screen.is-on")?.hasAttribute("data-settled") ? 160 : 0;
      offAt.current = performance.now(); setResume(false); go("off");
      timer.current = setTimeout(finish, offMs.current);
    }, hold);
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
    explicit.current = true; // a deliberate move (wheel gesture, key, tab, link): no hysteresis hold
    scrollTo({ top: top + starts[i] + 8, behavior: "auto" });
    if (focus) pendingFocus.current = i;
  }, []);

  useEffect(() => {
    if (phase === "on" && pendingFocus.current === active) { pendingFocus.current = -1; focusScreen(active); }
  }, [active, phase]);

  useLayoutEffect(() => {
    measure();
    const h = hashRef.current(location.hash);
    if (h > 0) scrollTo({ top: geo.current.top + geo.current.starts[h] + 8, behavior: "auto" });
    update();
    const onScroll = () => { if (!raf.current) raf.current = requestAnimationFrame(update); };
    const onResize = () => { measure(); update(); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); clearTimeout(timer.current); cancelAnimationFrame(raf.current); };
  }, [measure, update]);

  // The wheel switches screens itself: one gesture, one screen. The browser never animates the page under it
  // (its smooth scrolling kept running past the next boundary, and the stage ping-ponged between screens).
  // A long window scrolls inside first; the gesture only switches at its edge. A pause of 220 ms ends a gesture.
  // Scrollbar, touch and keyboard keep the native scroll mapped to screens, as before.
  useEffect(() => {
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      const g = gesture.current;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (!dy) return;
      if (e.timeStamp - g.last > 220) { g.locked = false; g.acc = 0; }
      g.last = e.timeStamp;
      const body = e.target instanceof Element ? e.target.closest(".screen.is-on .win__body") : null;
      if (!g.locked && body) {
        const room = dy > 0 ? body.scrollHeight - body.clientHeight - body.scrollTop : body.scrollTop;
        if (room > 1) { g.acc = 0; return; } // the window scrolls; the page does not move
      }
      e.preventDefault();
      if (g.locked) return;
      if (Math.sign(dy) !== Math.sign(g.acc)) g.acc = 0;
      g.acc += dy;
      if (Math.abs(g.acc) < 50) return;
      g.locked = true; g.acc = 0;
      goTo(activeRef.current + Math.sign(dy), false);
    };
    addEventListener("wheel", onWheel, { passive: false });
    return () => removeEventListener("wheel", onWheel);
  }, [goTo]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = document.activeElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName || "") || el?.isContentEditable) return;
      if (e.key === " " && el?.closest("a, button, summary, [role=button], [role=menuitem]")) return;
      if (el?.closest("[role=menu]")) return;
      const i = activeRef.current;
      const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (down || up) {
        // A long window scrolls first (the focused one, else the one in front); the screen changes at its edge.
        const body = el?.closest?.(".screen.is-on .win__body") || screens()[i]?.querySelector(".win.is-front .win__body");
        const room = body ? (down ? body.scrollHeight - body.clientHeight - body.scrollTop : body.scrollTop) : 0;
        e.preventDefault();
        if (room > 2) {
          const step = e.key.startsWith("Arrow") ? 48 : Math.round(body.clientHeight * 0.85);
          body.scrollBy({ top: (down ? 1 : -1) * Math.min(step, room) });
          return;
        }
        goTo(i + (down ? 1 : -1));
      } else if (e.key === "Home") { e.preventDefault(); goTo(0); }
      else if (e.key === "End") { e.preventDefault(); goTo(count - 1); }
    };
    const onHash = () => { const h = hashRef.current(location.hash); if (h >= 0) goTo(h); };
    addEventListener("keydown", onKey);
    addEventListener("hashchange", onHash);
    return () => { removeEventListener("keydown", onKey); removeEventListener("hashchange", onHash); };
  }, [goTo, count]);

  const onFocusScreen = (i) => () => { if (i !== activeRef.current) goTo(i, false); };
  return { track, active, target, phase, resume, boot, quick, goTo, onFocusScreen };
}

// ---------------------------------------------------------------- chrome
function Clock({ lang, ui }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 20000); return () => clearInterval(t); }, []);
  const time = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(now);
  return html`<span className="clock"><${ClockIcon} size=${14} /><time dateTime=${now.toISOString()}>${time}</time><span className="clock__city">${ui.city}</span></span>`;
}

function MenuBar({ page, ui, content, where, mirrorHref }) {
  const base = langBase(page);
  const pages = (kind, all) => [
    { label: all, href: href(`${base}/${kind}`), checked: page.slug === `${base}/${kind}` },
    { type: "separator" },
    ...listing(content, page.lang, kind).map(({ p, short }) => ({ label: kind === "projects" ? fileName(p.slug) : short, href: href(p.slug), checked: p.slug === page.slug })),
  ];
  const trigger = (label, on) => html`<${Button} variant="ghost" size="sm" className=${"menu" + (on ? " is-on" : "")} aria-current=${on ? "page" : undefined}>${label} <${ChevronDownIcon} size=${14} /><//>`;
  const all = [
    { label: ui.home, href: href(base || "/"), checked: where === "home" },
    { label: ui.work, href: href(`${base}/work`), checked: where === "work" },
    { label: ui.projects, href: href(`${base}/projects`), checked: where === "projects" },
    { label: ui.about, href: href(`${base}/about`), checked: where === "about" },
  ];
  const here = { home: ui.home, work: ui.work, projects: ui.projects, about: ui.about }[where];
  return html`<header className="menubar">
    <a className="brand" href=${href(base || "/")} aria-label=${`niloo.dev, ${ui.home}`} aria-current=${where === "home" ? "page" : undefined}>
      <${Logo} name="NILOO" size="sm" cursor=${false} mark=${html`<${TerminalIcon} />`} />
    </a>
    <nav className="menus" aria-label=${ui.mainNav}>
      <${DropdownMenu} label=${ui.work} items=${pages("work", ui.allWork)} trigger=${trigger(ui.work, where === "work")} />
      <${DropdownMenu} label=${ui.projects} items=${pages("projects", ui.allProjects)} trigger=${trigger(ui.projects, where === "projects")} />
      <${Button} variant="ghost" size="sm" href=${href(`${base}/about`)} className=${"menu" + (where === "about" ? " is-on" : "")} aria-current=${where === "about" ? "page" : undefined}>${ui.about}<//>
    </nav>
    <span className="menubar__end">
      <span className="menubar__compact"><${DropdownMenu} label=${ui.menu} items=${all} align="end" trigger=${html`<${Button} variant="ghost" size="sm" className="menu"><${MenuIcon} size=${16} /> ${here}<//>`} /></span>
      <${Button} variant="ghost" size="sm" className="lang" href=${mirrorHref} hrefLang=${page.lang === "pt" ? "en" : "pt-BR"} lang=${page.lang === "pt" ? "en" : "pt-BR"} aria-label=${ui.other}>${ui.otherShort}<//>
      <${Clock} lang=${page.lang} ui=${ui} />
    </span>
  </header>`;
}

function TaskBar({ page, ui, screens, target, goTo, next }) {
  const base = langBase(page);
  const segs = unPt(page.slug).split("/").filter(Boolean);
  const crumbs = [{ label: "~", href: segs.length ? href(base || "/") : undefined },
    ...segs.map((seg, i) => ({ label: seg, href: i < segs.length - 1 ? href(`${base}/${segs.slice(0, i + 1).join("/")}`) : undefined }))];
  const last = target === screens.length - 1;
  const nextLabel = next ? `${next.kind === "projects" ? ui.nextProject : ui.nextCase}: ${next.short}` : ui.next;
  return html`<footer className="taskbar">
    <${Breadcrumb} label=${ui.path} items=${crumbs} max=${3} className="crumbs" />
    <nav className="tasks" aria-label=${ui.screens}>
      ${screens.map((s, i) => html`<button key=${s.id} type="button" className=${"task" + (i === target ? " is-on" : "")} aria-current=${i === target ? "step" : undefined} title=${s.full} aria-label=${s.full} onClick=${() => goTo(i)}>
        <span className="task__label">${s.label}</span></button>`)}
    </nav>
    <span className="tasks__phone">
      <${DropdownMenu} label=${ui.screens} side="top" items=${[{ type: "heading", label: ui.screens }, ...screens.map((s, i) => ({ label: s.label, checked: i === target, onSelect: () => goTo(i) }))]}
        trigger=${html`<${Button} variant="outline" size="sm" className="tasks__current">${screens[target]?.label} <${ChevronUpIcon} size=${14} /><//>`} />
    </span>
    <span className="tray">
      <span className="tray__count" aria-hidden="true">${target + 1}/${screens.length}</span>
      <${IconButton} size="sm" variant="outline" label=${ui.prev} icon=${html`<${ArrowUpIcon} />`} disabled=${target === 0} onClick=${() => goTo(target - 1)} />
${last && next
        ? html`<${Button} size="sm" variant="primary" href=${href(next.p.slug)} aria-label=${nextLabel} className="tray__next">${next.kind === "projects" ? ui.nextProject : ui.nextCase} <${ChevronRightIcon} size=${14} /><//>`
        : html`<${IconButton} size="sm" variant="outline" label=${ui.next} icon=${html`<${ArrowDownIcon} />`} disabled=${last} onClick=${() => goTo(target + 1)} />`}
    </span>
  </footer>`;
}

function DesktopIcons({ page, ui, onContact }) {
  const base = langBase(page);
  const icons = [
    { label: ui.icons.work, url: `${base}/work`, icon: FolderIcon },
    { label: ui.icons.projects, url: `${base}/projects`, icon: FolderIcon },
    { label: ui.icons.about, url: `${base}/about`, icon: UserIcon },
    { label: ui.icons.github, url: "https://github.com/niloodev", icon: ExternalLinkIcon },
    { label: ui.icons.contact, url: "#contact", icon: InboxIcon, onClick: onContact },
  ];
  return html`<nav className="icons" aria-label=${ui.desktop}>
    ${icons.map((ic) => html`<a key=${ic.label} className="icon" href=${ic.url.startsWith("#") ? ic.url : href(ic.url)}
        target=${isExternal(ic.url) ? "_blank" : undefined} rel=${isExternal(ic.url) ? "noopener" : undefined}
        onClick=${ic.onClick ? (e) => { e.preventDefault(); ic.onClick(); } : undefined}>
      <span className="icon__glyph" aria-hidden="true"><${ic.icon} size=${30} /></span><span className="icon__label">${ic.label}</span></a>`)}
  </nav>`;
}

// ---------------------------------------------------------------- page
function Page({ content }) {
  const page = content.pages[ROUTE] || content.pages["/"];
  const ui = UI[page.lang];
  const home = page.slug === "/" || page.slug === "/pt";
  const where = home ? "home" : /\/about$/.test(page.slug) ? "about" : /\/work/.test(page.slug) ? "work" : "projects";
  const projectsIndex = /^\/(pt\/)?projects$/.test(page.slug);
  const [f, setF] = useState(deskFactor);
  useEffect(() => { const on = () => setF(deskFactor()); addEventListener("resize", on); return () => removeEventListener("resize", on); }, []);
  // The screen of the contact is named by the contact ("Stack · Let's talk" reads as such).
  const vis = useMemo(() => visualsFor(page, content), [page]);
  const hasNext = /^\/(?:pt\/)?(work|projects)\/./.test(page.slug);
  const screens = useMemo(() => buildScreens(page, home || projectsIndex, f, vis, hasNext).map((sc) => {
    const titles = sc.hero ? [ui.overview, ...sc.secs.map((s) => s.title)] : sc.secs.filter((s) => !s.intoNext).map((s) => s.title);
    return { ...sc, titles, label: titles.map((x) => shortTitle(x)).join(" · "), full: titles.join(", ") };
  }).map((sc, i, all) => {
    // Two sections with the same lead ("Olhar Digital: ...") are named by what comes after the colon.
    const heads = all.flatMap((x) => x.titles.map((y) => shortTitle(y)));
    const label = sc.titles.map((x) => (heads.filter((h) => h === shortTitle(x)).length > 1 ? shortTitle(x, true) : shortTitle(x))).join(" · ");
    return { ...sc, label };
  }), [page, f]);
  const ids = screens.map((s) => s.id);
  const screenOfHash = useCallback((hash) => {
    const id = decodeURIComponent((hash || "").slice(1));
    if (!id) return -1;
    return screens.findIndex((sc) => sc.id === id || sc.secs.some((s) => s.id === id));
  }, [screens]);
  const { track, active, target, phase, resume, boot, quick, goTo, onFocusScreen } = useStage(ids, screenOfHash);
  const contactId = page.sections.find(hasMail)?.id;

  // A case or a project ends pointing to the next one (same order as the menus and ls).
  const kind = (/^\/(?:pt\/)?(work|projects)\/./.exec(page.slug) || [])[1];
  const next = useMemo(() => {
    if (!kind) return null;
    const list = listing(content, page.lang, kind);
    const at = list.findIndex((x) => x.p.slug === page.slug);
    return at < 0 ? null : { ...list[(at + 1) % list.length], kind };
  }, [page]);

  // Changing language keeps the screen: the section at the same position in the other language.
  const mirror = page.lang === "pt" ? unPt(page.slug) : page.slug === "/" ? "/pt" : `/pt${page.slug}`;
  const sc = screens[target];
  const secAt = sc && !sc.hero ? page.sections.indexOf(page.sections.find((x) => x.id === sc.secs[0].id)) : -1;
  const mirrorSec = secAt >= 0 ? content.pages[mirror]?.sections[secAt]?.id : null;
  const mirrorHref = href(mirrorSec ? `${mirror}#${mirrorSec}` : mirror);

  useEffect(() => {
    document.documentElement.lang = page.lang === "pt" ? "pt-BR" : "en";
    document.title = page.meta.title || page.h1;
  }, [page]);

  return html`
  <a className="skip" href="#main">${ui.skip}</a>
  <${MenuBar} page=${page} ui=${ui} content=${content} where=${where} mirrorHref=${mirrorHref} />
  ${home && html`<${DesktopIcons} page=${page} ui=${ui} onContact=${() => goTo(screenOfHash(`#${contactId}`))} />`}
  <main id="main" className=${"track" + (home ? " track--home" : "")} ref=${track}>
    <div className="stage" data-boot=${boot ? "" : undefined}>
      <${GridBackground} fade=${true} />
      ${screens.map((s, i) => html`<${Screen} key=${s.id} sc=${s} i=${i} active=${active} phase=${phase} resume=${resume} boot=${boot} quick=${quick} page=${page} content=${content} ui=${ui} home=${home}
        onFocusScreen=${onFocusScreen} next=${i === screens.length - 1 && !s.hero ? next : null} />`)}
      <${Scanlines} vignette=${true} />
    </div>
  </main>
  <${TaskBar} page=${page} ui=${ui} screens=${screens} target=${target} goTo=${goTo} next=${next} />`;
}

const root = document.getElementById("root");
root.dataset.accent = ACCENT ? "custom" : "green";
if (ACCENT) root.style.setProperty("--frog-accent", ACCENT);
fetch("content.json").then((r) => r.json()).then((content) => createRoot(root).render(html`<${Page} content=${content} />`));
