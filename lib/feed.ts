// The Atom feed of the blog, one per language, with the whole text of the articles and the notes.
import { content, getPage } from "@/lib/content";
import { timeline } from "@/lib/content/notes";
import type { Block, Page } from "@/lib/content/types";
import { SITE, abs, htmlLang, inLang, type Lang } from "@/lib/site";

export const feedPath = (lang: Lang) => `${inLang("/notes", lang)}/feed.xml`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (u: string) => (u.startsWith("/") ? abs(u) : u);

function inline(text: string): string {
  let out = "", last = 0;
  for (const m of text.matchAll(/\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g)) {
    out += esc(text.slice(last, m.index));
    if (m[1] !== undefined) out += `<strong>${inline(m[1])}</strong>`;
    else if (m[2] !== undefined) out += `<a href="${esc(url(m[3]))}">${inline(m[2])}</a>`;
    else out += `<code>${esc(m[4])}</code>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}
const lines = (text: string) => text.split("\n").map(inline).join("<br/>");

export function blockHtml(b: Block): string {
  switch (b.t) {
    case "p": return `<p>${lines(b.text)}</p>`;
    case "h3": return `<h3>${inline(b.text)}</h3>`;
    case "ul": return `<ul>${b.items.map((i) => `<li>${lines(i)}</li>`).join("")}</ul>`;
    case "quote": return `<blockquote>${b.lines.filter((l) => l.trim()).map((l) => `<p>${inline(l)}</p>`).join("")}</blockquote>`;
    case "code": return `<pre><code>${esc(b.text)}</code></pre>`;
    case "figure": return `<figure><img src="${esc(abs(b.src))}" alt="${esc(b.alt)}" width="${b.width}" height="${b.height}"/><figcaption>${inline(b.caption)}</figcaption></figure>`;
    case "table":
      return `<table><thead><tr>${b.head.map((h) => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${b.rows
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table>`;
  }
}
const articleHtml = (page: Page) =>
  [...page.intro.map(blockHtml), ...page.sections.flatMap((s) => [`<h2>${inline(s.title)}</h2>`, ...s.blocks.map(blockHtml)])].join("");

export function atom(lang: Lang): string {
  const blog = getPage(inLang("/notes", lang));
  const ui = content.ui[lang];
  const home = abs(blog.slug);
  const at = (iso: string) => `${iso}T12:00:00Z`; // at noon, a reader in any part of the Americas or Europe shows the same day
  const entries = timeline(lang).map((e) => {
    const page = e.kind === "article" ? getPage(e.href) : null;
    const link = page ? abs(page.slug) : `${home}#${e.id}`;
    // A feed asks for a title and a note has none: its kind and its day.
    const title = e.kind === "note" ? `${ui.note}, ${e.iso}` : e.kind === "ship" ? `${ui.shipped}: ${e.title}` : e.title;
    const html = page ? articleHtml(page) : `<p>${lines(e.text)}</p>${e.kind === "ship" ? `<p><a href="${esc(abs(e.href))}">${esc(e.title)}</a></p>` : ""}`;
    return {
      updated: page?.meta.updated || e.iso,
      xml: [
        "  <entry>",
        `    <id>${link}</id>`,
        `    <title>${esc(title)}</title>`,
        `    <link rel="alternate" type="text/html" href="${link}"/>`,
        `    <published>${at(e.iso)}</published>`,
        `    <updated>${at(page?.meta.updated || e.iso)}</updated>`,
        `    <category term="${e.kind}"/>`,
        ...(page ? [`    <summary>${esc(e.text)}</summary>`] : []),
        `    <content type="html">${esc(html)}</content>`,
        "  </entry>",
      ].join("\n"),
    };
  });
  const updated = entries.map((e) => e.updated).sort().pop() || blog.lastmod;
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${htmlLang(lang)}">`,
    `  <id>${home}</id>`,
    `  <title>${esc(blog.meta.og_title || blog.h1)}</title>`,
    `  <subtitle>${esc(blog.meta.description)}</subtitle>`,
    `  <link rel="self" type="application/atom+xml" href="${abs(feedPath(lang))}"/>`,
    `  <link rel="alternate" type="text/html" href="${home}"/>`,
    `  <updated>${at(updated)}</updated>`,
    `  <author><name>${SITE.person}</name><uri>${SITE.url}</uri></author>`,
    ...entries.map((e) => e.xml),
    "</feed>",
    "",
  ].join("\n");
}

export const feedResponse = (lang: Lang) => new Response(atom(lang), { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
