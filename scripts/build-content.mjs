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
// The pictures of the blog come from ../assets/notes/<slug>/ and are copied to public/notes/.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { finishPosts, parsePage, readStream, webpSize } from "./copy.mjs";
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

// Last commit date of a copy file in career-kb (YYYY-MM-DD): the page's real lastmod / dateModified.
function lastmod(path) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", relative(copyDir, path)], { cwd: copyDir, encoding: "utf8" }).trim();
    return out || null;
  } catch {
    return null;
  }
}

const problems = [];
const pages = {};
for (const file of walk(copyDir).filter((f) => !f.endsWith("llms.txt.md"))) {
  const page = parsePage(readFileSync(file, "utf8"), lastmod(file));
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
        size = existsSync(file) ? webpSize(readFileSync(file)) : null;
        if (!size) problems.push(`${where} ${p.id}: public${src[lang]} is missing or is not a plain lossy WebP`);
      }
      // A short silent video of the same screen, that plays over the print.
      const clip = p.clip ? ["webm", "mp4"].map((ext) => `${slug}/${p.id}.${g.captured}.${ext}`) : null;
      for (const f of clip || []) if (!existsSync(join(root, "public", f))) problems.push(`${where} ${p.id}: public${f} is missing`);
      return { id: p.id, src, ...size, ...(clip ? { clip } : {}), alt: p.alt, caption: p.caption, ...(note ? { note } : {}) };
    }),
  };
}

// The blog: the articles are pages, the notes and what shipped live in one file, and the pictures are copied to the site.
const assetsDir = join(copyDir, "../assets/notes");
const posts = finishPosts(pages, (slug, file) => {
  const path = join(assetsDir, slug, file);
  return existsSync(path) ? readFileSync(path) : null;
});
const stream = readStream(data("stream.json"), pages);
problems.push(...posts.problems, ...stream.problems);

for (const slug of Object.keys(visuals)) if (!pages[slug]) problems.push(`_data/visuals.json: unknown page ${slug}`);
for (const [slug, list] of Object.entries(visuals)) {
  const ids = new Set(pages[slug]?.sections.map((s) => s.id));
  for (const v of list) {
    // A session is the print of a project without screens: it opens the page, and like a print it says what ran and when.
    if (v.kind === "session" && (v.at !== "top" || !v.version || !/^\d{4}-\d{2}-\d{2}$/.test(v.captured || ""))) problems.push(`_data/visuals.json: ${slug} ${v.file} needs at "top", a version and a capture date`);
    if (v.kind !== "session" && !ids.has(v.at)) problems.push(`_data/visuals.json: ${slug} has no section #${v.at}`);
    // One lit thing per figure (The One Phosphor Rule).
    const lit = (v.kind === "ladder" ? v.rungs : v.kind === "plan" ? v.rows : v.kind === "session" ? v.lines : v.kind === "lanes" ? v.steps : null)?.filter((x) => x.lit || x.gate || x.kind === "success").length;
    if (lit !== undefined && lit !== 1) problems.push(`_data/visuals.json: ${slug} ${v.file} lights ${lit} rows, and it must light one`);
    if (v.kind === "session" && list.find((x) => x.kind === "session") !== v) problems.push(`_data/visuals.json: ${slug} has more than one session`);
    // Every file that a request names is in the tree, once.
    if (v.kind === "tree") {
      const names = (nodes) => nodes.flatMap((n) => [n.name, ...names(n.children || [])]);
      const all = names(v.tree);
      for (const f of v.asks.flatMap((a) => a.files)) if (all.filter((n) => n === f).length !== 1) problems.push(`_data/visuals.json: ${slug} ${v.file} asks for ${f}, that is not in the tree once`);
      for (const a of v.asks) if (!a.files.includes(a.open.file) || !a.open.mark.length || a.open.mark.some((i) => !a.open.code[i])) problems.push(`_data/visuals.json: ${slug} ${v.file} opens ${a.open.file} without a line of it that changes`);
    }
    if (v.kind === "article" && !Object.values(pages).some((p) => p.meta.project === slug)) problems.push(`_data/visuals.json: ${slug} ${v.file} has no article about this project`);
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
const json = JSON.stringify({ pages: sorted, stream: stream.items, visuals, prints, ui, mcp, ansi, llms, marca }, null, 1) + "\n";
// The favicon: the symbol on its dark tile, 16 x 16, crisp at any integer scale.
const iconFile = join(root, "app/icon.svg");
const icon = marca["simbolo-tela"] + "\n";

// The pictures of the articles: exactly the ones the copy uses.
const picturesDir = join(root, "public/notes");
const served = existsSync(picturesDir) ? readdirSync(picturesDir, { recursive: true }).map((f) => `/notes/${String(f).replaceAll("\\", "/")}`).filter((f) => f.endsWith(".webp")) : [];

if (check) {
  const missing = [...posts.files.keys()].filter((f) => !served.includes(f));
  if (missing.length || served.length !== posts.files.size) {
    console.error("public/notes is out of date: run npm run content");
    process.exit(1);
  }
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
  rmSync(picturesDir, { recursive: true, force: true });
  for (const [src, bytes] of posts.files) {
    mkdirSync(dirname(join(root, "public", src)), { recursive: true });
    writeFileSync(join(root, "public", src), bytes);
  }
  const en = Object.values(pages).filter((p) => p.lang === "en").length;
  console.log(`content/content.json: ${Object.keys(pages).length} pages (${en} EN, ${Object.keys(pages).length - en} PT), ${stream.items.length} short posts`);
}
