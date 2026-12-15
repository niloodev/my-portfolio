#!/usr/bin/env node
// Reads the portfolio copy from career-kb and writes content.json for the prototype.
// The prototype never carries hand-typed copy: change the copy, run this again.
//
// Usage: node design/prototype/build-content.mjs [copyDir]
// Default copyDir: ../career-kb/canais/portfolio/copy (sibling of this repo), or $COPY_DIR.

import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const copyDir =
  process.argv[2] || process.env.COPY_DIR || join(here, "../../../career-kb/canais/portfolio/copy");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : name.endsWith(".md") ? [path] : [];
  });
}

const slugify = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[`*[\]()'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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

// Markdown subset used by the copy: ###, paragraphs (line breaks kept), lists,
// blockquotes, tables. Inline marks (links, bold, code) stay as text for the renderer.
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
      while (i < lines.length && /^(- |  )/.test(lines[i])) {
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

function parsePage(path) {
  const [meta, body] = parseFrontmatter(readFileSync(path, "utf8"));
  const lines = body.split("\n").filter((l) => !l.trimStart().startsWith("> 🛠"));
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
  return {
    slug: meta.slug,
    lang: meta.slug === "/pt" || meta.slug?.startsWith("/pt/") ? "pt" : "en",
    meta,
    h1,
    intro: parseBlocks(intro),
    sections: sections.map(({ id, title, lines: l }) => ({ id, title, blocks: parseBlocks(l) })),
  };
}

const files = walk(copyDir).filter((f) => !f.endsWith("llms.txt.md"));
const pages = {};
const problems = [];
for (const file of files) {
  const page = parsePage(file);
  const where = relative(copyDir, file);
  if (!page.slug) problems.push(`${where}: no slug`);
  if (!page.h1) problems.push(`${where}: no H1`);
  if (!page.intro.length && !page.sections.length) problems.push(`${where}: empty`);
  pages[page.slug] = { ...page, file: where };
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const out = join(here, "content.json");
writeFileSync(out, JSON.stringify({ source: relative(here, copyDir), builtAt: new Date().toISOString(), pages }, null, 1));
const en = Object.values(pages).filter((p) => p.lang === "en").length;
console.log(`content.json: ${Object.keys(pages).length} pages (${en} EN, ${Object.keys(pages).length - en} PT) from ${copyDir}`);
