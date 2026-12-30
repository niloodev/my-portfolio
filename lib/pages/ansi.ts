// Builds the terminal version of one page on the server (see lib/ansi.ts).
import { renderAnsi } from "@/lib/ansi";
import { svgPixels } from "@/lib/brand";
import { content, listing, mirrorOf } from "@/lib/content";
import { blogIsOpen, bylineOf, listPosts, withTimeline } from "@/lib/content/notes";
import type { Page } from "@/lib/content/types";
import { plain } from "@/lib/markdown";
import { isBlog, isPost } from "@/lib/notes";
import { mdPath } from "@/lib/seo";
import { SITE, abs, inLang, unPt } from "@/lib/site";

export function ansiPage(page: Page): string {
  const { lang } = page;
  const ui = content.ui[lang];
  const en = unPt(page.slug);
  const go = (slug: string, label: string) => ({ path: slug.replace(/^\//, ""), label });
  const items = (kind: "work" | "projects" | "notes") => (kind === "notes" ? listPosts(lang) : listing(lang, kind)).map((x) => go(x.slug, x.short));
  const [, kind, child] = /^\/(work|projects|notes)(\/.+)?$/.exec(en) || [];
  const list = kind ? items(kind as "work" | "projects" | "notes") : [];
  const at = list.findIndex((x) => `/${x.path}` === page.slug);
  const pages = [
    go(inLang("/", lang), ui.home),
    go(inLang("/about", lang), ui.about),
    go(inLang("/work", lang), ui.allWork),
    go(inLang("/projects", lang), ui.allProjects),
    ...(blogIsOpen() ? [go(inLang("/notes", lang), ui.allNotes)] : []),
  ].filter((x) => `/${x.path}` !== page.slug);
  // The home lists everything, an index its own items, a case or project the next one.
  const more = en === "/" ? [...items("work"), ...items("projects"), ...items("notes")] : child ? (list.length > 1 ? [list[(at + 1) % list.length]] : []) : list;
  return renderAnsi(isBlog(page.slug) ? withTimeline(page) : page, {
    t: content.ansi[lang],
    brand: svgPixels(content.marca["nome-tela"]),
    abs: (url) => (url.startsWith("#") ? abs(page.slug) + url : url.startsWith("/") ? abs(url) : url),
    nav: [...more, ...pages, go(mirrorOf(page), plain(ui.other))],
    md: SITE.url + mdPath(page),
    mcp: SITE.mcp,
    byline: isPost(page.slug) ? bylineOf(page) : undefined,
  });
}
