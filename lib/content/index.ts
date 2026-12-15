// Server-side access to the copy (content/content.json, built from career-kb by scripts/build-content.mjs).
// Never import this from a client component: it would ship every page to the browser.
import raw from "@/content/content.json";
import { inLang, unPt, type Lang } from "@/lib/site";
import type { Content, Page } from "./types";
import { metaFields, plain } from "@/lib/markdown";

export const content = raw as unknown as Content;

export function getPage(slug: string): Page {
  const page = content.pages[slug];
  if (!page) throw new Error(`No copy for ${slug}`);
  return page;
}

/** EN slugs of every page, in a stable order (home, about, indexes, cases, projects). */
export function enSlugs(): string[] {
  return Object.keys(content.pages).filter((s) => !s.startsWith("/pt"));
}

/** Slugs of the cases or projects (without the leading kind), for generateStaticParams. */
export function childSlugs(kind: "work" | "projects"): string[] {
  return enSlugs()
    .filter((s) => s.startsWith(`/${kind}/`))
    .map((s) => s.slice(kind.length + 2));
}

export type ListItem = { slug: string; short: string; start: string; file: string };

/**
 * One listing for the menus, the terminal (`ls`) and "next case": cases newest start year first,
 * projects in the order of the Projects page itself. One name per case everywhere: the page's own H1.
 */
export function listing(lang: Lang, kind: "work" | "projects"): ListItem[] {
  const pre = lang === "pt" ? "/pt" : "";
  const index = content.pages[`${pre}/projects`];
  const order = [...JSON.stringify(index?.sections || []).matchAll(/\(\/(?:pt\/)?projects\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
  return Object.values(content.pages)
    .filter((p) => p.lang === lang && p.slug.startsWith(`${pre}/${kind}/`))
    .map((p) => {
      const meta = p.intro.find((b) => b.t === "p" && metaFields(b.text));
      const fields = meta && meta.t === "p" ? metaFields(meta.text) : null;
      const period = fields?.find((x) => /^(Period|Período|Year|Ano|When|Quando)/i.test(x.label))?.value || "";
      const file = unPt(p.slug).split("/").pop() || "";
      return { slug: p.slug, short: plain(p.h1), start: (period.match(/\b(19|20)\d\d\b/) || [""])[0], file };
    })
    .sort((a, b) =>
      kind === "projects"
        ? rank(order, a.file) - rank(order, b.file)
        : (Number(b.start) || 0) - (Number(a.start) || 0) || a.slug.localeCompare(b.slug),
    );
}
const rank = (order: string[], file: string) => (order.indexOf(file) < 0 ? 999 : order.indexOf(file));

/** The same page in the other language. */
export const mirrorOf = (page: Page) => (page.lang === "pt" ? unPt(page.slug) : inLang(page.slug, "pt"));
