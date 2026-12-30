#!/usr/bin/env node
// Post-build SEO check (career-kb handoff-etapa2.md §6). Reads the server HTML of every URL without running JS
// and checks it against the copy (content/content.json). Exits 1 on any failure.
//
// Usage: npm run build && npm run check:seo        (starts `next start` on a free port)
//        CONTENT=fixtures npm run check:seo       (the same over the build with the sample posts, npm run build:fixtures)
//        BASE=http://localhost:3100 npm run check:seo   (uses a server that is already up)

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isPost } from "./copy.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const content = JSON.parse(readFileSync(join(root, process.env.CONTENT === "fixtures" ? "content/content.fixtures.json" : "content/content.json"), "utf8"));
const HOST = "https://www.niloo.dev";
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

// ---------------------------------------------------------------- server
async function freePort() {
  return new Promise((res) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });
}
async function startServer() {
  if (process.env.BASE) return { base: process.env.BASE.replace(/\/$/, ""), stop: () => {} };
  const port = await freePort();
  const child = spawn(join(root, "node_modules/.bin/next"), ["start", "-p", String(port)], { cwd: root, stdio: "ignore" });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(base + "/robots.txt")).ok) return { base, stop: () => child.kill() };
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  child.kill();
  throw new Error("next start did not come up (did you run npm run build?)");
}

// ---------------------------------------------------------------- text
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'", "#x27": "'" };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m),
  );
const norm = (s) => s.replace(/\p{Extended_Pictographic}️?/gu, "").replace(/\s+/g, " ").trim();
const INLINE = /^(a|strong|b|em|i|code|span|time|abbr)$/i;
/** Visible text of the server HTML: no scripts, no screen-reader-only extras, inline tags joined. */
function visibleText(html) {
  const body = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<span class="frog-sr-only">[\s\S]*?<\/span>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/<\/?([a-z0-9]+)\b[^>]*>/gi, (_, tag) => (INLINE.test(tag) ? "" : " "));
  return norm(decode(body));
}
/** The copy of a block as the fragments a reader sees (labels and values apart, separators gone). */
function fragments(text) {
  return text
    .replace(/\*\*([^*]+?):\*\*/g, "\n$1\n")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|`/g, "")
    .split(/\n|\s·\s|\s\|\s/)
    .map(norm)
    .filter((x) => x.length > 2);
}
// A two-column table renders as a description list (label, value): its header row is implied, not shown.
const blockTexts = (b) =>
  b.t === "p" || b.t === "h3" ? [b.text]
  : b.t === "ul" ? b.items
  : b.t === "quote" ? b.lines
  : b.t === "table" ? [...(b.head.length === 2 ? [] : b.head), ...b.rows.flat()]
  : b.t === "figure" ? [b.caption]
  : [];

const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*|`/g, "");

// ---------------------------------------------------------------- checks
const unPt = (s) => s.replace(/^\/pt(?=\/|$)/, "") || "/";
const abs = (p) => (p === "/" ? HOST : HOST + p);
const isBlog = (slug) => unPt(slug) === "/notes";
/** Nothing leads to the blog before its first article: it is not in the sitemap, and search engines are told to wait. */
const blogIsOpen = Object.keys(content.pages).some(isPost);
const isListed = (slug) => !isBlog(slug) || blogIsOpen;
const attr = (html, re) => (html.match(re) || [])[1];

async function checkPage(base, page) {
  const where = page.slug;
  const res = await fetch(base + page.slug, { redirect: "manual" });
  if (res.status !== 200) return fail(where, `HTTP ${res.status}`);
  const html = await res.text();
  // The email shows in a copy field (an input's value), beside an "Email me" button.
  const text = `${visibleText(html)} ${[...html.matchAll(/<input[^>]*\bvalue="([^"]*)"/g)].map((m) => decode(m[1])).join(" ")}`;

  // Copy, phrase by phrase.
  const missing = [];
  const all = [page.h1, ...page.intro.flatMap(blockTexts), ...page.sections.flatMap((s) => [s.title, ...s.blocks.flatMap(blockTexts)])];
  for (const t of all) for (const f of fragments(t)) if (!text.includes(f)) missing.push(f);
  // Code is shown as it is written: a glob or a backtick in it is not Markdown.
  const code = [page.intro, ...page.sections.map((s) => s.blocks)].flat().filter((b) => b.t === "code");
  for (const l of code.flatMap((b) => b.text.split("\n")).map(norm)) if (!text.includes(l)) missing.push(l);
  if (missing.length) fail(where, `${missing.length} phrase(s) of the copy missing from the HTML: ${missing.map((m) => `"${m.slice(0, 70)}"`).join(", ")}`);

  // Head.
  const lang = page.lang === "pt" ? "pt-BR" : "en";
  if (attr(html, /<html[^>]*\blang="([^"]+)"/) !== lang) fail(where, `<html lang> is not ${lang}`);
  if (decode(attr(html, /<title>([^<]*)<\/title>/) || "") !== page.meta.title) fail(where, "title differs from the copy");
  if (decode(attr(html, /<meta name="description" content="([^"]*)"/) || "") !== page.meta.description) fail(where, "description differs from the copy");
  if (attr(html, /<link rel="canonical" href="([^"]+)"/) !== abs(page.slug)) fail(where, "canonical is not the page's own URL");
  if (/<meta name="keywords"/.test(html)) fail(where, "meta keywords present");
  if (/<meta name="robots" content="[^"]*noindex/.test(html) === isListed(where)) fail(where, isListed(where) ? "noindex" : "an empty blog without noindex");
  const alt = Object.fromEntries([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
  const en = unPt(page.slug);
  const want = { en: abs(en), "pt-BR": abs(en === "/" ? "/pt" : `/pt${en}`), "x-default": abs(en) };
  for (const [k, v] of Object.entries(want)) if (alt[k] !== v) fail(where, `hreflang ${k} is ${alt[k]}, expected ${v}`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail(where, `${(html.match(/<h1[\s>]/g) || []).length} H1 (needs exactly 1)`);
  for (const p of ["og:title", "og:description", "og:url", "og:image", "og:locale", "og:locale:alternate"])
    if (!new RegExp(`<meta property="${p}"`).test(html)) fail(where, `${p} missing`);
  if (attr(html, /<meta property="og:url" content="([^"]+)"/) !== abs(page.slug)) fail(where, "og:url is not the canonical");
  if (/(href|content)="https:\/\/www\.niloo\.dev\/[^"#?]*\/"/.test(html)) fail(where, "a URL with a trailing slash");
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g))
    if (m[1].length > 1 && m[1].endsWith("/")) fail(where, `internal link with a trailing slash: ${m[1]}`);

  // JSON-LD.
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (ld.length !== 1) return fail(where, `${ld.length} JSON-LD blocks (expected 1)`);
  let data;
  try {
    data = JSON.parse(ld[0][1]);
  } catch (e) {
    return fail(where, `JSON-LD does not parse: ${e.message}`);
  }
  const graph = data["@graph"] || [];
  const types = graph.map((n) => n["@type"]);
  for (const n of graph) {
    if (n["@id"] && !n["@id"].startsWith(HOST)) fail(where, `relative @id ${n["@id"]}`);
    if (["Review", "AggregateRating", "FAQPage", "HowTo"].includes(n["@type"])) fail(where, `forbidden type ${n["@type"]}`);
    if (n.inLanguage && typeof n.inLanguage === "string" && n.inLanguage !== lang) fail(where, `${n["@type"]} inLanguage ${n.inLanguage}`);
  }
  const kind = en === "/" ? "home" : en === "/about" ? "about" : /^\/(work|projects)$/.test(en) ? "index" : isBlog(en) ? "blog" : isPost(en) ? "post" : en.startsWith("/work/") ? "case" : "project";
  const need = {
    home: ["WebSite", "Person", "WebPage"],
    about: ["Person", "ProfilePage", "BreadcrumbList"],
    index: ["CollectionPage", "BreadcrumbList"],
    case: ["Article", "BreadcrumbList"],
    project: ["SoftwareSourceCode", "BreadcrumbList"],
    blog: ["Blog", "BreadcrumbList"],
    post: ["BlogPosting", "BreadcrumbList"],
  }[kind];
  for (const t of need) if (!types.includes(t)) fail(where, `JSON-LD without ${t}`);
  if (types.includes("ProfilePage") && kind !== "about") fail(where, "ProfilePage outside /about");
  const person = graph.find((n) => n["@type"] === "Person");
  if (person && person["@id"] !== `${HOST}/#person`) fail(where, "Person @id is not /#person");
  if ((kind === "case" || kind === "project") && page.meta.published) {
    const node = graph.find((n) => ["Article", "ItemPage"].includes(n["@type"]));
    if (node?.datePublished !== page.meta.published) fail(where, "datePublished differs from the copy");
    if (!new RegExp(`<time dateTime="${page.meta.published}"`).test(html)) fail(where, "no visible publication date");
  }
  if (kind === "blog") {
    for (const s of content.stream) {
      if (!html.includes(`id="${s.id}"`)) fail(where, `the post ${s.id} is not in the HTML`);
      if (!text.includes(norm(plain(s.text[page.lang])))) fail(where, `the text of ${s.id} is not in the HTML`);
    }
    if (!html.includes(`type="application/atom+xml" href="${abs(page.slug)}/feed.xml"`)) fail(where, "the feed is not in the head");
  }
  if (kind === "post") {
    const node = graph.find((n) => n["@type"] === "BlogPosting") || {};
    if (node.datePublished !== page.meta.published || node.dateModified !== (page.meta.updated || page.meta.published)) fail(where, "the dates differ from the copy");
    for (const k of ["headline", "author", "publisher", "image", "wordCount", "timeRequired", "isPartOf"]) if (!node[k]) fail(where, `BlogPosting without ${k}`);
    for (const day of [page.meta.published, page.meta.updated].filter(Boolean)) if (!html.includes(`<time dateTime="${day}"`)) fail(where, `${day} is not visible`);
    if (!text.includes(norm(page.meta.dek))) fail(where, "the dek is not in the HTML");
    if (!/<meta property="og:type" content="article"/.test(html)) fail(where, "og:type is not article");
  }
  return html;
}

async function checkFeeds(base) {
  for (const [lang, slug] of [["en", "/notes"], ["pt", "/pt/notes"]]) {
    const where = `${slug}/feed.xml`;
    const r = await fetch(base + where);
    const xml = await r.text();
    if (r.status !== 200 || !/^application\/atom\+xml/.test(r.headers.get("content-type") || "")) fail(where, `HTTP ${r.status} ${r.headers.get("content-type")}`);
    const posts = Object.values(content.pages).filter((p) => p.lang === lang && isPost(p.slug));
    if ((xml.match(/<entry>/g) || []).length !== posts.length + content.stream.length) fail(where, "not one entry per post");
    for (const p of posts) if (!xml.includes(`<id>${abs(p.slug)}</id>`)) fail(where, `missing ${p.slug}`);
    if (/href=&quot;\/|src=&quot;\//.test(xml)) fail(where, "a relative address in the text");
  }
}

async function checkDiscovery(base) {
  const robots = await fetch(base + "/robots.txt");
  const rt = await robots.text();
  if (!/^text\/plain/.test(robots.headers.get("content-type") || "")) fail("/robots.txt", "not text/plain");
  if (!rt.includes(`Sitemap: ${HOST}/sitemap.xml`)) fail("/robots.txt", "no Sitemap on the canonical host");
  if (/^Disallow:\s*\/\s*$/m.test(rt)) fail("/robots.txt", "something is disallowed");
  if (/^Host:/m.test(rt)) fail("/robots.txt", "Host: line");
  for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot"]) if (!rt.includes(`User-agent: ${bot}`)) fail("/robots.txt", `no group for ${bot}`);
  if (!rt.includes("Content-Signal: search=yes, ai-input=yes, ai-train=yes")) fail("/robots.txt", "no Content-Signal");

  const sm = await (await fetch(base + "/sitemap.xml")).text();
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expected = Object.keys(content.pages).filter(isListed).map(abs);
  if (urls.length !== expected.length) fail("/sitemap.xml", `${urls.length} URLs (expected ${expected.length})`);
  for (const u of expected) if (!urls.includes(u)) fail("/sitemap.xml", `missing ${u}`);
  if (/<changefreq>|<priority>/.test(sm)) fail("/sitemap.xml", "changefreq or priority");
  if ((sm.match(/<xhtml:link /g) || []).length !== expected.length * 3) fail("/sitemap.xml", "not 3 alternates per URL");
  if ((sm.match(/<lastmod>/g) || []).length !== expected.length) fail("/sitemap.xml", "lastmod missing");

  const llms = await fetch(base + "/llms.txt");
  if (!/^text\/plain; charset=utf-8/i.test(llms.headers.get("content-type") || "")) fail("/llms.txt", "not text/plain; charset=utf-8");
  const lt = await llms.text();
  if (lt !== content.llms) fail("/llms.txt", "differs from the copy");
  if (lt.includes("🛠")) fail("/llms.txt", "production note leaked");

  for (const p of Object.values(content.pages)) {
    const og = `/og/${p.lang}${unPt(p.slug) === "/" ? "/home" : unPt(p.slug)}.png`;
    const r = await fetch(base + og, { method: "HEAD" });
    if (r.status !== 200 || !/image\/png/.test(r.headers.get("content-type") || "")) fail(og, `HTTP ${r.status} ${r.headers.get("content-type")}`);
  }
  // Markdown mirror of every page: text/markdown, noindex, the HTML page as canonical, the copy without notes.
  for (const p of Object.values(content.pages)) {
    const md = unPt(p.slug) === "/" ? `${p.lang === "pt" ? "/pt" : ""}/index.md` : `${p.slug}.md`;
    const r = await fetch(base + md);
    const body = await r.text();
    if (r.status !== 200 || !/^text\/markdown/.test(r.headers.get("content-type") || "")) fail(md, `HTTP ${r.status} ${r.headers.get("content-type")}`);
    if (!/noindex/.test(r.headers.get("x-robots-tag") || "")) fail(md, "no X-Robots-Tag noindex");
    if (r.headers.get("link") !== `<${abs(p.slug)}>; rel="canonical"`) fail(md, "Link canonical is not the HTML page");
    if (!body.startsWith(`# ${p.h1}`)) fail(md, "does not open with the page H1");
    if (body.includes("🛠")) fail(md, "production note leaked");
    if (/\]\(\//.test(body)) fail(md, "relative link left in the mirror");
  }
  const mdMissing = await fetch(base + "/no-such-page.md");
  if (mdMissing.status !== 404) fail("/no-such-page.md", `HTTP ${mdMissing.status} (expected 404)`);
  const nf = await fetch(base + "/no-such-page");
  if (nf.status !== 404) fail("/no-such-page", `HTTP ${nf.status} (expected 404)`);
  const slash = await fetch(base + "/work/", { redirect: "manual" });
  if (![301, 308].includes(slash.status)) fail("/work/", `HTTP ${slash.status} (expected a redirect to /work)`);
}

// ---------------------------------------------------------------- main
const { base, stop } = await startServer();
try {
  const htmls = {};
  for (const page of Object.values(content.pages)) htmls[page.slug] = await checkPage(base, page);
  // hreflang reciprocity: every page is listed by its mirror.
  for (const page of Object.values(content.pages)) {
    const mirror = page.lang === "pt" ? unPt(page.slug) : unPt(page.slug) === "/" ? "/pt" : `/pt${page.slug}`;
    const h = htmls[mirror];
    if (h && !h.includes(`href="${abs(page.slug)}"`)) fail(page.slug, `not listed by its mirror ${mirror}`);
  }
  await Promise.all([checkFeeds(base), checkDiscovery(base)]);
} finally {
  stop();
}

const n = Object.keys(content.pages).length;
if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\nSEO check: ${errors.length} problem(s) in ${n} pages`);
  process.exit(1);
}
console.log(`SEO check: ${n} pages, ${n} Markdown mirrors, sitemap, robots.txt, llms.txt and ${n} OG images OK`);
