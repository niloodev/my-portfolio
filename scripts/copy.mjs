// How the copy of career-kb becomes data: frontmatter, the Markdown subset, pages, and the posts of the blog
// (Field Notes). Pure functions over text, shared by build-content.mjs, build-fixtures.mjs and the unit tests.
import { createHash } from "node:crypto";
import { dropNotes } from "./notes.mjs";

export const slugify = (s) =>
  s
    .replace(/\*\*|`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n")) return [{}, raw];
  const end = raw.indexOf("\n---\n", 4);
  const meta = {};
  for (const line of raw.slice(4, end).split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, "");
  }
  return [meta, raw.slice(end + 5)];
}

const FENCE = /^```/;
/** A picture alone on its line: ![alt](file.webp "caption"). */
export const FIGURE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/;

// Markdown subset used by the copy: ###, paragraphs (line breaks kept), lists, blockquotes, tables and, in the posts,
// code (```ts name.ts), pictures and pull quotes (> !). Inline marks (links, bold, code) stay as text; the site renders them.
export function parseBlocks(lines) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (FENCE.test(line)) {
      const [lang = "", ...name] = line.slice(3).trim().split(/\s+/);
      const code = [];
      i++;
      while (i < lines.length && !FENCE.test(lines[i])) code.push(lines[i++]);
      i++;
      blocks.push({ t: "code", lang: lang || "text", ...(name.length ? { file: name.join(" ") } : {}), text: code.join("\n") });
      continue;
    }
    const figure = line.match(FIGURE);
    if (figure) { blocks.push({ t: "figure", src: figure[2], alt: figure[1], caption: figure[3] || "" }); i++; continue; }
    if (line.startsWith("### ")) { blocks.push({ t: "h3", text: line.slice(4).trim() }); i++; continue; }
    if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      blocks.push({ t: "table", head: cells(rows[0]), rows: rows.slice(2).map(cells) });
      continue;
    }
    if (/^- /.test(line)) {
      const items = [];
      while (i < lines.length && /^(- | {2})/.test(lines[i])) {
        if (lines[i].startsWith("- ")) items.push(lines[i].slice(2).trim());
        else items[items.length - 1] += "\n" + lines[i].trim();
        i++;
      }
      blocks.push({ t: "ul", items });
      continue;
    }
    if (line.startsWith(">")) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith(">")) { quote.push(lines[i].replace(/^>\s?/, "")); i++; }
      const pull = /^!\s/.test(quote[0]);
      if (pull) quote[0] = quote[0].replace(/^!\s+/, "");
      blocks.push({ t: "quote", lines: quote, ...(pull ? { pull: true } : {}) });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(### |\||- |>|```)/.test(lines[i]) && !FIGURE.test(lines[i])) { para.push(lines[i].trim()); i++; }
    blocks.push({ t: "p", text: para.join("\n") });
  }
  return blocks;
}

/** One page of the copy. `lastmod` is the day of its last commit in career-kb. */
export function parsePage(raw, lastmod) {
  const [meta, body] = parseFrontmatter(raw);
  const lines = dropNotes(body.split("\n"));
  let h1 = "";
  const intro = [];
  const sections = [];
  let current = null;
  let code = false; // a # inside a code block is a comment, not a title
  for (const line of lines) {
    if (FENCE.test(line)) code = !code;
    else if (!code && /^# (?!#)/.test(line)) { h1 = line.slice(2).trim(); continue; }
    else if (!code && line.startsWith("## ")) {
      const title = line.slice(3).trim();
      current = { id: slugify(title), title, lines: [] };
      sections.push(current);
      continue;
    }
    (current ? current.lines : intro).push(line);
  }
  const slug = meta.slug;
  return {
    slug,
    lang: slug === "/pt" || slug?.startsWith("/pt/") ? "pt" : "en",
    meta,
    h1,
    intro: parseBlocks(intro),
    sections: sections.map(({ id, title, lines: l }) => ({ id, title, blocks: parseBlocks(l) })),
    lastmod,
    // The page as Markdown (served as /<page>.md for agents): the copy itself, without production notes.
    md: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
  };
}

/** Width and height of a plain lossy WebP (no alpha, no metadata chunk), the only format the site takes; null otherwise. */
export function webpSize(b) {
  if (b.toString("latin1", 8, 16) !== "WEBPVP8 ") return null;
  return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
}

/** The same for a plain lossless WebP: the format of the pixel art of the brand kit (career-kb canais/marca/pixel-art). */
export function losslessSize(b) {
  if (b.toString("latin1", 8, 16) !== "WEBPVP8L" || b[20] !== 0x2f) return null;
  const bits = b.readUInt32LE(21);
  return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
}

// ---------------------------------------------------------------- the blog
/** An article: /notes/<slug> or /pt/notes/<slug>. */
export const isPost = (slug = "") => /^(\/pt)?\/notes\/[^/]+$/.test(slug);
const enOf = (slug) => slug.replace(/^\/pt(?=\/)/, "");
const isDay = (s = "") => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

const WORDS_PER_MINUTE = 220;
const blockWords = (b) =>
  (b.t === "ul" ? b.items : b.t === "quote" ? b.lines : b.t === "table" ? [b.head, ...b.rows].flat() : b.t === "figure" ? [b.caption] : b.t === "code" ? [] : [b.text]).join(" ");
/** Words of an article (its text and captions, without the code) and the minutes to read them. */
export function readingOf(page) {
  const text = [page.intro, ...page.sections.map((s) => [{ t: "h3", text: s.title }, ...s.blocks])].flat().map(blockWords).join(" ");
  const words = (text.replace(/\]\([^)]+\)/g, "").match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length;
  return { words, minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)) };
}

/**
 * Finishes the articles in place: reading time, and every picture as a file of the site with its size. A picture gets
 * a piece of its hash in the name, because an optimized copy may stay a month in a cache (next.config.ts).
 * `read(slug, file)` gives the bytes of a picture or null; `base` is the folder of the site that has them.
 * Returns the files to serve and what is wrong.
 */
export function finishPosts(pages, read, base = "/notes") {
  const problems = [];
  const files = new Map();
  // A lossless cover is pixel art: the page draws it at a whole scale, as it is. Anything else is a photo or a screenshot.
  const picture = (page, file, where, cover = false) => {
    const name = page.slug.split("/").pop();
    const bytes = /^[\w.-]+\.webp$/.test(file || "") ? read(name, file) : null;
    const art = bytes && cover && losslessSize(bytes);
    const size = art || (bytes && webpSize(bytes));
    if (!size) {
      problems.push(`${where}: ${file || "(no file)"} is missing in assets/notes/${name}/ or is not a plain lossy WebP`);
      return { src: "", width: 0, height: 0 };
    }
    const src = `${base}/${name}/${file.replace(/\.webp$/, "")}.${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}.webp`;
    files.set(src, bytes);
    return { src, ...size, ...(art ? { art: true } : {}) };
  };
  for (const page of Object.values(pages).filter((p) => isPost(p.slug))) {
    const { meta } = page, where = page.slug;
    for (const k of ["title", "description", "dek", "cover", "cover_alt"]) if (!meta[k]) problems.push(`${where}: no ${k}`);
    if (!isDay(meta.published)) problems.push(`${where}: published needs a day (YYYY-MM-DD)`);
    if (meta.updated && (!isDay(meta.updated) || meta.updated < meta.published)) problems.push(`${where}: updated needs a day after published`);
    if (meta.project && !(/^\/projects\/./.test(meta.project) && pages[meta.project])) problems.push(`${where}: project ${meta.project} is not the EN page of a project`);
    if (!page.sections.length) problems.push(`${where}: an article needs at least one section (##)`);
    const mirror = pages[page.lang === "pt" ? enOf(page.slug) : `/pt${page.slug}`];
    if (!mirror) problems.push(`${where}: no version in the other language`);
    else if (page.lang === "en") {
      const facts = (p) => [p.meta.published, p.meta.updated, p.meta.project, p.sections.length].join(" ");
      if (facts(page) !== facts(mirror)) problems.push(`${where}: published, updated, project or the number of sections differ between EN and PT`);
    }
    page.cover = { ...picture(page, meta.cover, `${where} cover`, true), alt: meta.cover_alt || "" };
    for (const b of [page.intro, ...page.sections.map((s) => s.blocks)].flat()) {
      if (b.t !== "figure") continue;
      if (!b.alt || !b.caption) problems.push(`${where}: ${b.src} needs an alt text and a caption`);
      const file = b.src;
      Object.assign(b, picture(page, file, where));
      page.md = page.md.replaceAll(`](${file} `, `](${b.src} `);
    }
    page.reading = readingOf(page);
  }
  return { problems, files };
}

/** The short posts of _data/stream.json: notes and what a project shipped. */
export function readStream(data, pages) {
  const problems = [];
  const items = data?.items || [];
  const seen = new Set(Object.keys(pages).filter(isPost).map((s) => s.split("/").pop()));
  // An id is an anchor of the page: it cannot repeat, nor be the name of an article or of a screen.
  for (const it of items) {
    const where = `_data/stream.json: ${it.id || "(no id)"}`;
    if (!/^[a-z][a-z0-9-]*$/.test(it.id || "") || /^(top|page-\d+)$/.test(it.id)) problems.push(`${where}: the id needs small letters, digits and hyphens, and cannot be top or page-N`);
    else if (seen.has(it.id)) problems.push(`${where}: repeated id`);
    seen.add(it.id);
    if (!["note", "ship"].includes(it.kind)) problems.push(`${where}: kind is note or ship`);
    if (!isDay(it.date)) problems.push(`${where}: date needs a day (YYYY-MM-DD)`);
    if (!it.text?.en || !it.text?.pt) problems.push(`${where}: no text in both languages`);
    if (it.kind === "ship") {
      if (!it.version) problems.push(`${where}: no version`);
      if (!pages[it.project] || !pages[`/pt${it.project}`]) problems.push(`${where}: project ${it.project} has no page in both languages`);
    }
  }
  // On the same day the order of the file is the order on the page: a newer version cannot be under an older one.
  items.forEach((it, i) => {
    const under = items.slice(i + 1).find((x) => it.kind === "ship" && x.kind === "ship" && x.project === it.project && x.date === it.date && it.version && x.version && it.version.localeCompare(x.version, "en", { numeric: true }) < 0);
    if (under) problems.push(`_data/stream.json: ${under.id} is newer than ${it.id} and came out on the same day: put it above`);
  });
  return { items, problems };
}
