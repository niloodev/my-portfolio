#!/usr/bin/env node
// Builds content/content.json from the portfolio copy in career-kb (a private sibling repo).
// The site never carries hand-typed copy: change the copy in career-kb, run this again, commit the JSON.
// Production notes (lines starting with "> 🛠") never leave career-kb.
//
// Usage:
//   node scripts/build-content.mjs            write content/content.json
//   node scripts/build-content.mjs --check    exit 1 if content/content.json is out of date
// Copy dir: $COPY_DIR or ../career-kb/canais/portfolio/copy. The brand symbol and name come from the brand kit
// next to it (canais/marca: the pixel grid and the SVGs its `npm run icones` generates); app/icon.svg is written too.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { dropNotes } from "./notes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const copyDir = process.env.COPY_DIR || join(root, "../career-kb/canais/portfolio/copy");
const outFile = join(root, "content/content.json");
const check = process.argv.includes("--check");

if (!existsSync(copyDir)) {
  console.error(`copy not found at ${copyDir} (set COPY_DIR)`);
  process.exit(1);
}


function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name.startsWith("_") ? [] : walk(path);
    return name.endsWith(".md") ? [path] : [];
  });
}

const slugify = (s) =>
  s
    .replace(/\*\*|`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n")) return [{}, raw];
  const end = raw.indexOf("\n---\n", 4);
  const meta = {};
  for (const line of raw.slice(4, end).split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, "");
  }
  return [meta, raw.slice(end + 5)];
}

// Markdown subset used by the copy: ###, paragraphs (line breaks kept), lists, blockquotes, tables.
// Inline marks (links, bold, code) stay as text; the site renders them.
function parseBlocks(lines) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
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
      blocks.push({ t: "quote", lines: quote });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(### |\||- |>)/.test(lines[i])) { para.push(lines[i].trim()); i++; }
    blocks.push({ t: "p", text: para.join("\n") });
  }
  return blocks;
}

// Last commit date of a copy file in career-kb (YYYY-MM-DD): the page's real lastmod / dateModified.
function lastmod(path) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", relative(copyDir, path)], { cwd: copyDir, encoding: "utf8" }).trim();
    return out || null;
  } catch {
    return null;
  }
}

function parsePage(path) {
  const [meta, body] = parseFrontmatter(readFileSync(path, "utf8"));
  const lines = dropNotes(body.split("\n"));
  let h1 = "";
  const intro = [];
  const sections = [];
  let current = null;
  for (const line of lines) {
    if (/^# (?!#)/.test(line)) { h1 = line.slice(2).trim(); continue; }
    if (line.startsWith("## ")) {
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
    lastmod: lastmod(path),
    // The page as Markdown (served as /<page>.md for agents): the copy itself, without production notes.
    md: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(),
  };
}

const problems = [];
const pages = {};
for (const file of walk(copyDir).filter((f) => !f.endsWith("llms.txt.md"))) {
  const page = parsePage(file);
  const where = relative(copyDir, file);
  if (!page.slug) problems.push(`${where}: no slug`);
  if (!page.h1) problems.push(`${where}: no H1`);
  if (!page.intro.length && !page.sections.length) problems.push(`${where}: empty`);
  if (JSON.stringify(page).includes("🛠")) problems.push(`${where}: a production note is left in the page`);
  if (!page.lastmod) problems.push(`${where}: not committed in career-kb (no lastmod)`);
  if (pages[page.slug]) problems.push(`${where}: slug ${page.slug} repeated`);
  pages[page.slug] = page;
}

// llms.txt: everything below the production note.
const llmsRaw = readFileSync(join(copyDir, "llms.txt.md"), "utf8").split("\n");
const llms = dropNotes(llmsRaw).join("\n").replace(/^\n+/, "");
if (llms.includes("🛠")) problems.push("llms.txt.md: a production note is left in the file");

const data = (name) => {
  const parsed = JSON.parse(readFileSync(join(copyDir, "_data", name), "utf8"));
  delete parsed.$comment;
  return parsed;
};
const visuals = data("visuals.json").pages;
const ui = data("ui.json");
const mcp = data("mcp.json");
const ansi = data("ansi.json");

// Real screenshots of the projects, the first one is the cover unless `cover` names another: each file, its size, and its words in both languages.
const prints = {};
const webpSize = (file) => {
  const b = readFileSync(file);
  if (b.toString("latin1", 8, 16) !== "WEBPVP8 ") return null; // plain lossy WebP: no alpha, no metadata chunk
  return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
};
for (const [slug, g] of Object.entries(data("prints.json").projects)) {
  const where = `_data/prints.json: ${slug}`;
  if (!pages[slug] || !pages[`/pt${slug}`]) problems.push(`${where} has no page in both languages`);
  if (!g.version || !g.source) problems.push(`${where}: no version or source`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.captured || "")) problems.push(`${where}: no capture date`);
  if (g.cover && !(g.prints?.some((p) => p.id === g.cover.id) && [undefined, "bottom"].includes(g.cover.from))) problems.push(`${where}: cover needs the id of a print, and from can only be "bottom"`);
  if (!g.prints?.length) problems.push(`${where}: no prints`);
  const both = (t) => t?.en && t?.pt;
  prints[slug] = {
    version: g.version,
    captured: g.captured,
    ...(g.cover ? { cover: g.cover } : {}),
    prints: (g.prints || []).map((p) => {
      const note = p.note || g.note;
      for (const k of ["alt", "caption"]) if (!both(p[k])) problems.push(`${where} ${p.id}: no ${k} in both languages`);
      if (note && !both(note)) problems.push(`${where} ${p.id}: no note in both languages`);
      const src = {};
      let size = null;
      for (const lang of ["en", "pt"]) {
        src[lang] = `${slug}/${p.id}${g.localized ? `.${lang}` : ""}.${g.captured}.webp`;
        const file = join(root, "public", src[lang]);
        size = existsSync(file) ? webpSize(file) : null;
        if (!size) problems.push(`${where} ${p.id}: public${src[lang]} is missing or is not a plain lossy WebP`);
      }
      // A short silent video of the same screen, that plays over the print.
      const clip = p.clip ? ["webm", "mp4"].map((ext) => `${slug}/${p.id}.${g.captured}.${ext}`) : null;
      for (const f of clip || []) if (!existsSync(join(root, "public", f))) problems.push(`${where} ${p.id}: public${f} is missing`);
      return { id: p.id, src, ...size, ...(clip ? { clip } : {}), alt: p.alt, caption: p.caption, ...(note ? { note } : {}) };
    }),
  };
}

for (const slug of Object.keys(visuals)) if (!pages[slug]) problems.push(`_data/visuals.json: unknown page ${slug}`);
for (const [slug, list] of Object.entries(visuals)) {
  const ids = new Set(pages[slug]?.sections.map((s) => s.id));
  for (const v of list) {
    if (!ids.has(v.at)) problems.push(`_data/visuals.json: ${slug} has no section #${v.at}`);
    // What takes the whole desk opens a section of the same page at its end.
    if ((v.kind === "scene" || v.kind === "sim") && !ids.has(v.to)) problems.push(`_data/visuals.json: ${slug} ${v.file} has no section #${v.to} to open`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// The brand (career-kb canais/marca): the symbol's pixel grid and the generated SVGs of the symbol and the name.
const marcaDir = join(copyDir, "../../marca");
const marcaSvg = (name) => {
  const file = join(marcaDir, "icones/marca", `${name}.svg`);
  if (!existsSync(file)) throw new Error(`${file} missing: run npm run icones in canais/marca`);
  const svg = readFileSync(file, "utf8").trim();
  // The site inlines this SVG: only plain drawing (svg, g, rect, path), never scripts, events or foreign content.
  const tags = [...svg.matchAll(/<\/?([a-zA-Z][\w:-]*)/g)].map((m) => m[1].toLowerCase());
  const bad = tags.filter((t) => !["svg", "g", "rect", "path"].includes(t));
  if (bad.length || /\son\w+\s*=|javascript:|href\s*=/i.test(svg)) throw new Error(`${file}: only svg, g, rect and path without events or links (found ${bad[0] || "an event or link"})`);
  return svg;
};
const symbolRows = readFileSync(join(marcaDir, "simbolo/simbolo.txt"), "utf8")
  .split("\n")
  .filter((l) => l.trim() && !l.startsWith("#"));
if (symbolRows.length !== 16 || symbolRows.some((r) => r.length !== 16)) problems.push("canais/marca/simbolo/simbolo.txt: the grid is not 16 x 16");
const marca = {
  simbolo: symbolRows,
  "simbolo-tela": marcaSvg("simbolo-tela"),
  "nome-tela": marcaSvg("nome-tela"),
};
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const sorted = Object.fromEntries(Object.entries(pages).sort(([a], [b]) => a.localeCompare(b)));
const json = JSON.stringify({ pages: sorted, visuals, prints, ui, mcp, ansi, llms, marca }, null, 1) + "\n";
// The favicon: the symbol on its dark tile, 16 x 16, crisp at any integer scale.
const iconFile = join(root, "app/icon.svg");
const icon = marca["simbolo-tela"] + "\n";

if (check) {
  const current = existsSync(outFile) ? readFileSync(outFile, "utf8") : "";
  if (current !== json || !existsSync(iconFile) || readFileSync(iconFile, "utf8") !== icon) {
    console.error("content/content.json or app/icon.svg is out of date: run npm run content");
    process.exit(1);
  }
  console.log("content/content.json is up to date");
} else {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, json);
  writeFileSync(iconFile, icon);
  const en = Object.values(pages).filter((p) => p.lang === "en").length;
  console.log(`content/content.json: ${Object.keys(pages).length} pages (${en} EN, ${Object.keys(pages).length - en} PT)`);
}
