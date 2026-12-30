// The posts of the blog in one language: its articles (pages of the copy) and the notes and releases of
// _data/stream.json, in one timeline. Server only, as lib/content.
import { isPost, monthLabel, number, byMonth, type Entry, type PostKind } from "@/lib/notes";
import { plain } from "@/lib/markdown";
import { SITE, inLang, type Lang } from "@/lib/site";
import { content, type ListItem } from "./index";
import type { Page, Section } from "./types";

const articles = (lang: Lang) => Object.values(content.pages).filter((p) => p.lang === lang && isPost(p.slug));
const nameOf = (slug: string) => slug.split("/").pop()!;

/** Until the first article is out, the blog has its address but nothing leads to it: no menu, no sitemap, no index. */
export const blogIsOpen = () => articles("en").length > 0;

// On the same day the article comes first, then what shipped, then the notes; after that, the order of stream.json, where
// what came out last is on top (a stable sort keeps it).
const RANK: Record<PostKind, number> = { article: 0, ship: 1, note: 2 };

/** Every post, newest first. */
export function timeline(lang: Lang): Entry[] {
  type Draft = Entry extends infer E ? (E extends Entry ? Omit<E, "n"> : never) : never;
  const posts: Draft[] = [
    ...articles(lang).map((p) => ({
      kind: "article" as const,
      id: nameOf(p.slug),
      iso: p.meta.published!, // the build refuses an article without it, or without a cover
      title: plain(p.h1),
      text: p.meta.dek!,
      href: p.slug,
      cover: p.cover!,
      minutes: p.reading!.minutes,
    })),
    ...content.stream.map((s) =>
      s.kind === "ship"
        ? { kind: s.kind, id: s.id, iso: s.date, title: `${nameOf(s.project)} ${s.version}`, text: s.text[lang], href: inLang(s.project, lang) }
        : { kind: s.kind, id: s.id, iso: s.date, text: s.text[lang] },
    ),
  ];
  posts.sort((a, b) => b.iso.localeCompare(a.iso) || RANK[a.kind] - RANK[b.kind]);
  return posts.map((p, i) => ({ ...p, n: posts.length - i }));
}

/** The articles for the terminal (`ls notes`) and "next article", newest first. */
export const listPosts = (lang: Lang): ListItem[] =>
  timeline(lang).flatMap((e) => (e.kind === "article" ? [{ slug: e.href, short: e.title, start: e.iso, file: e.id }] : []));

/** Who wrote an article and when, as text: what its page shows under the title, for whoever reads it without the page. */
export function bylineOf(page: Page) {
  const ui = content.ui[page.lang];
  const { published, updated } = page.meta;
  return [`${ui.by} ${SITE.person} (${SITE.handle})`, published, ...(updated ? [`${ui.updated} ${updated}`] : []), `${page.reading!.minutes} ${ui.minRead}`].join(" · ");
}

/** A post as one line of Markdown. A note and a release have no page: their number links to where they are on the blog. */
function line(e: Entry, lang: Lang) {
  const ui = content.ui[lang];
  const n = e.kind === "article" ? number(e.n) : `[${number(e.n)}](${inLang("/notes", lang)}#${e.id})`;
  const head = `${n} · ${e.iso} · `;
  if (e.kind === "note") return `${head}${ui.note}: ${e.text}`;
  if (e.kind === "ship") return `${head}${ui.shipped}: [${e.title}](${e.href}). ${e.text}`;
  return `${head}${ui.article}: [${e.title}](${e.href}) (${e.minutes} ${ui.minRead}). ${e.text}`;
}

/** The page of the blog with its timeline as sections, one per month: what a terminal and the Markdown mirror show. */
export const withTimeline = (page: Page): Page => {
  const sections: Section[] = byMonth(timeline(page.lang)).map(({ month, entries }) => {
    const title = monthLabel(month, page.lang);
    return { id: month, title: title[0].toUpperCase() + title.slice(1), blocks: [{ t: "ul", items: entries.map((e) => line(e, page.lang)) }] };
  });
  const md = sections.map((s) => `## ${s.title}\n\n${s.blocks.flatMap((b) => (b.t === "ul" ? b.items.map((i) => `- ${i}`) : [])).join("\n")}`);
  return { ...page, sections, md: [page.md, ...md].join("\n\n") };
};

/** The page of the blog with one section per note and release, for the search (the articles are pages of their own). */
export const withPosts = (page: Page): Page => ({
  ...page,
  sections: timeline(page.lang).flatMap((e) => (e.kind === "article" ? [] : [{ id: e.id, title: e.kind === "ship" ? e.title : content.ui[page.lang].note, blocks: [{ t: "p", text: e.text }] }])),
});
