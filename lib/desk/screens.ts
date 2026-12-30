// Which sections share a desktop, and how a desk is named and packed. Pure functions, ported from
// design/prototype/app.js (buildScreens, packColumns, shortTitle, shortName, kindOf) with the same rules.
import type { Block, Page, Section, Visual } from "@/lib/content/types";
import { hasEntries, isEntry, links, parts, slugify, weight } from "@/lib/markdown";
import type { NotesScreen } from "@/lib/notes";
import { unPt } from "@/lib/site";

/** The projects with real screenshots (their files and words are in the content: lib/prints.ts), in the order of the covers. */
export const WITH_PRINTS = ["/projects/frog-ui", "/projects/frog-devland", "/projects/magista-rpg", "/projects/vee", "/projects/blocari-cms"];
/** Lycaria is a legacy project that no longer runs: its page keeps the logo of the game, and no list shows it. */
export const LOGO = { slug: "/projects/lycaria", name: "Lycaria", src: "/projects/lycaria-game-logo.png", width: 3840, height: 2160 };

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const fileName = (slug: string) => unPt(slug).split("/").pop() || "home";

// Window titles are labels (frog-ui: Silkscreen for one to three words): a slug cut to three meaningful words.
const STOP = new Set([
  "a", "an", "the", "and", "of", "to", "from", "in", "on", "it", "its", "i", "my", "for", "with", "e", "o", "os", "as",
  "de", "do", "da", "dos", "das", "em", "no", "na", "um", "uma", "que", "eu", "meu", "minha", "para", "com", "this",
  "these", "este", "esta", "neste", "nesta", "ele", "how", "como",
]);
export function shortName(slug: string) {
  if (slug.length <= 16) return slug;
  const words = slug.split("-").filter(Boolean).filter((w) => !STOP.has(w)).slice(0, 3);
  while (words.length > 1 && words.join("-").length > 16) words.pop();
  return words.join("-");
}
/** The "(1/2)" a long folder gets when it is split over two screens of a small desk. */
const PART = /\s*\(\d\/\d\)$/;
const withPart = (title: string, n: 1 | 2) => `${title} (${n}/2)`;
/** A section's own title, without the part a split adds (headings keep the copy's title; only tabs show it). */
export const baseTitle = (title: string) => title.replace(PART, "");

/** A tab names its screen with short titles: before a colon (or after it), cut at a whole word near 24 characters. */
export function shortTitle(title: string, afterColon = false) {
  const part = (title.match(PART) || [""])[0];
  const base = title.slice(0, title.length - part.length);
  const head = (afterColon && base.includes(":") ? base.split(":").slice(1).join(":") : base.split(":")[0]).trim();
  let out: string[] = [];
  if (head.length <= 24) out = head.split(" ");
  else
    for (const w of head.split(" ")) {
      if ([...out, w].join(" ").length > 24) break;
      out.push(w);
    }
  while (out.length > 1 && STOP.has(out[out.length - 1].toLowerCase().replace(/[,;.]$/, ""))) out.pop();
  const txt = (out.join(" ") || head.slice(0, 24)).replace(/[,;.:]+$/, "");
  return txt.charAt(0).toUpperCase() + txt.slice(1) + part;
}

/** A list of projects with screenshots becomes a desk of viewers (only when it shows several of them). */
export const projItems = (blocks: Block[]) =>
  blocks.find(
    (b): b is Extract<Block, { t: "ul" }> =>
      b.t === "ul" && b.items.filter((it) => links(it).some((l) => WITH_PRINTS.includes(unPt(l.url)))).length >= 3,
  );

export type SecKind = "reviews" | "showcase" | "parts" | "install" | "folder" | "doc";
export function kindOf(s: { blocks: Block[] }): SecKind {
  if (s.blocks.filter((b) => b.t === "quote").length > 1) return "reviews";
  if (projItems(s.blocks)) return "showcase";
  if (parts(s.blocks).filter((p) => p.title).length >= 3) return "parts";
  if (s.blocks.filter((b) => b.t === "code").length > 1) return "install";
  if (hasEntries(s.blocks)) return "folder";
  return "doc";
}

/** A visual resolved to its own page: `sec` is the section id in this language, `key` its window key. */
export type PageVisual = Visual & { key: string; sec: string };
/** The opening of a page, for the one visual that belongs beside it instead of a section (a session, where a project has no screen to print). */
export const OPENING = "top";
/** The EN page's visuals placed in this page (the PT page uses the section at the same position). */
export function visualsFor(page: Page, enPage: Page | undefined, visuals: Visual[] = []): PageVisual[] {
  return visuals
    .map((v, i) => {
      const at = enPage ? enPage.sections.findIndex((x) => x.id === v.at) : -1;
      return { ...v, key: `vis${i}`, sec: v.at === OPENING ? OPENING : at >= 0 ? page.sections[at]?.id : "" } as PageVisual;
    })
    .filter((v) => v.sec);
}

/** Desk weight of each kind of visual (a 1440x900 desk holds about LIMIT). */
export const VW: Record<Visual["kind"], number> = { flow: 800, report: 450, meters: 500, split: 700, bars: 700, timeline: 700, sim: 800, scene: 800, session: 660, ladder: 800, plan: 900, tree: 1600, article: 300, lanes: 800 };

export type DeskSection = Section & { kind: SecKind; vis: PageVisual[]; w: number; part?: 1 | 2; intoNext?: boolean };
export type Screen = {
  id: string;
  hero?: boolean;
  secs: DeskSection[];
  w: number;
  solo: boolean;
  /** A screen of the blog (/notes) and the posts on it, instead of sections. */
  notes?: NotesScreen;
  /** The one screen of an article. */
  post?: true;
};

// Budgets are for a 1440x900 desk; a smaller screen gets proportionally less per desk (f).
const LIMIT = 2400, HERO_LIMIT = 2400, LONELY = 900, JOIN_MAX = 3400, BIG = 2000;
export const deskFactor = (w: number, h: number) => Math.round(clamp((w * h) / (1440 * 900), 0.6, 1.3) * 10) / 10;
const RELATED = /^(related|relacionados)$/;
const winsOf = (sc: Screen) => sc.secs.reduce((a, x) => a + 1 + x.vis.length, 0);

export function buildScreens(page: Page, heroSolo: boolean, f = 1, vis: PageVisual[] = [], hasNext = false): Screen[] {
  const secs: DeskSection[] = page.sections.map((s) => {
    const sv = vis.filter((v) => v.sec === s.id);
    return { ...s, kind: kindOf(s), vis: sv, w: weight(s.blocks) + sv.reduce((a, v) => a + VW[v.kind], 0) };
  });
  // A long folder becomes two screens when the desk is small: half the entries each, the lead text on the first.
  const split: DeskSection[] = [];
  for (const s of secs) {
    const entries = s.kind === "folder" ? s.blocks.filter((_, i) => isEntry(s.blocks, i)).length : 0;
    if (entries < 6 || s.w <= 3800 * f) {
      split.push(s);
      continue;
    }
    const half = Math.floor(entries / 2);
    const cut = s.blocks.findIndex((_, i) => isEntry(s.blocks, i) && s.blocks.slice(0, i).filter((__, j) => isEntry(s.blocks, j)).length === half);
    split.push(
      { ...s, title: withPart(s.title, 1), blocks: s.blocks.slice(0, cut), w: weight(s.blocks.slice(0, cut)), part: 1 },
      { ...s, id: `${s.id}-2`, title: withPart(s.title, 2), blocks: s.blocks.slice(cut), w: weight(s.blocks.slice(cut)), part: 2, vis: [] },
    );
  }
  const all = split;
  const solo = (s: DeskSection) =>
    !!s.part || s.kind === "parts" || s.kind === "showcase" || s.kind === "install" || s.w > BIG * f || (s.kind === "reviews" && s.blocks.filter((b) => b.t === "quote").length > 3);
  // What sits beside the opening takes room from it: on a small desk the first section then goes to the next screen.
  const beside = vis.filter((v) => v.sec === OPENING).reduce((a, v) => a + VW[v.kind], 0);
  const list: Screen[] = [{ id: "top", hero: true, secs: [], w: weight(page.intro) + beside, solo: heroSolo }];
  for (const s of all) {
    const cur = list[list.length - 1];
    const lim = (cur.hero ? HERO_LIMIT : LIMIT) * f;
    // A desk holds at most 4 windows (a visual is a window too).
    const freeRel = hasNext && RELATED.test(s.id) && s === all[all.length - 1] && !cur.hero;
    const fits =
      !solo(s) && !cur.solo && !(cur.hero && s.vis.length) && cur.secs.length < (cur.hero ? 1 : 3) &&
      winsOf(cur) + 1 + s.vis.length <= 4 && cur.w + s.w <= lim;
    if (freeRel || fits) {
      cur.secs.push(s);
      cur.w += s.w;
    } else list.push({ id: s.id, secs: [s], w: s.w, solo: solo(s) });
  }
  // A short section left alone joins a neighbor that is only text, so no screen is one small window.
  for (let i = list.length - 1; i > 0; i--) {
    const sc = list[i];
    if (sc.secs.length !== 1 || sc.w >= LONELY * f || sc.solo) continue;
    const ok = (n?: Screen) =>
      !!n && !n.hero && winsOf(n) + winsOf(sc) <= 4 && n.secs.every((x) => x.kind === "doc" || x.kind === "folder") && n.w + sc.w <= JOIN_MAX * f;
    const prev = list[i - 1], next = list[i + 1];
    const into = ok(prev) ? prev : ok(next) ? next : null;
    if (!into) continue;
    if (into === prev) into.secs.push(...sc.secs);
    else {
      into.secs.unshift(...sc.secs);
      into.id = sc.id;
    }
    into.w += sc.w;
    into.solo = false;
    list.splice(i, 1);
  }
  // The last screen of a case also shows next.md, which carries the Related links (no window of their own).
  const last = list[list.length - 1];
  const rel = hasNext ? last.secs[last.secs.length - 1] : undefined;
  if (rel && RELATED.test(rel.id) && !rel.vis.length) rel.intoNext = true;
  // Related alone on the last screen would leave next.md by itself under a tab with no name:
  // the previous screen hands down its last section, so the last desk has a document beside next.md.
  if (hasNext && last.secs.every((x) => x.intoNext) && list.length > 1) {
    const prev = list[list.length - 2];
    if (!prev.hero && !prev.solo && prev.secs.length > 1) {
      const moved = prev.secs.pop()!; // prev.secs.length > 1, checked above
      prev.w -= moved.w;
      last.secs.unshift(moved);
      last.w += moved.w;
      last.id = moved.id;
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

/** Splits items, in order, into at most k columns with the lightest heaviest column. */
export function packColumns<T extends { w: number }>(secs: T[], k: number): T[][] {
  if (secs.length <= k) return secs.map((s) => [s]);
  let best: { worst: number; all: T[][] } | null = null;
  const walk = (i: number, cols: T[][]) => {
    if (cols.length === k - 1) {
      const all = [...cols, secs.slice(i)];
      const worst = Math.max(...all.map((c) => c.reduce((a, s) => a + s.w, 0)));
      if (!best || worst < best.worst) best = { worst, all };
      return;
    }
    for (let j = i + 1; j <= secs.length - (k - 1 - cols.length); j++) walk(j, [...cols, secs.slice(i, j)]);
  };
  walk(0, []);
  return best!.all; // set on the first full split: there is always one when secs.length > k
}

/** Columns get their width from how much they hold, within limits, so nothing floats in empty space. */
export function colsStyle(ws: number[]) {
  const avg = ws.reduce((a, b) => a + b, 0) / ws.length;
  return { gridTemplateColumns: ws.map((w) => `minmax(0, ${clamp(w / avg, 0.62, 1.6).toFixed(2)}fr)`).join(" ") };
}

export type TaskScreen = Screen & { titles: string[]; label: string; full: string };
/** Names every screen for the task bar; two sections with the same lead are named by what follows the colon. */
export function nameScreens(screens: Screen[], overview: string): TaskScreen[] {
  const titled = screens.map((sc) => {
    const titles = sc.hero ? [overview, ...sc.secs.map((s) => s.title)] : sc.secs.filter((s) => !s.intoNext).map((s) => s.title);
    return { ...sc, titles, full: titles.join(", ") };
  });
  const heads = titled.flatMap((x) => x.titles.map((y) => shortTitle(y)));
  return titled.map((sc) => ({
    ...sc,
    label: sc.titles.map((x) => (heads.filter((h) => h === shortTitle(x)).length > 1 ? shortTitle(x, true) : shortTitle(x))).join(" · "),
  }));
}

/** The screens of the blog, for the stage and the task bar. */
export const blogScreens = (list: NotesScreen[], overview: string): TaskScreen[] =>
  list.map((s) => ({ id: s.id, notes: s, secs: [], w: 0, solo: true, titles: [s.label], label: s.label || overview, full: s.label || overview }));
/** An article is one screen. */
export const postScreen = (title: string): TaskScreen[] => [{ id: "top", post: true, secs: [], w: 0, solo: true, titles: [title], label: title, full: title }];

/** The hash of the window of a visual: `#devland-3d` for devland.3d. */
export const visualHash = (v: { file: string }) => slugify(v.file);

/** The screen that holds a hash: a screen id, or the id of any section or visual in it. */
export function screenOfHash(screens: Screen[], hash: string) {
  let id = (hash || "").slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    return -1; // a malformed hash (#%) opens the first screen, never breaks the page
  }
  if (!id) return -1;
  return screens.findIndex((sc) => sc.id === id || sc.notes?.entries.some((e) => e.id === id) || sc.secs.some((s) => s.id === id || s.vis.some((v) => visualHash(v) === id)));
}
