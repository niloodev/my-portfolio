// Builds the desktop's data for one page on the server (see components/desktop/data.ts).
import type { ArticleLink, DesktopData, PostData } from "@/components/desktop/data";
import { content, getPage, listing, mirrorOf } from "@/lib/content";
import { blogIsOpen, listPosts, timeline } from "@/lib/content/notes";
import type { Page } from "@/lib/content/types";
import { scaleSvg } from "@/lib/brand";
import { visualsFor } from "@/lib/desk/screens";
import { datedOf, pageShortName } from "@/lib/seo";
import { coversOf, galleryOf } from "@/lib/prints";
import { afterName, plain } from "@/lib/markdown";
import { isBlog, isPost } from "@/lib/notes";
import { formatDate, inLang, unPt } from "@/lib/site";

function postData(page: Page): PostData {
  const day = (iso: string) => ({ iso, text: formatDate(iso, page.lang) });
  const { published, updated, project } = page.meta;
  const all = timeline(page.lang).flatMap((e) => (e.kind === "article" ? [e] : []));
  const about = project ? getPage(inLang(project, page.lang)) : null;
  return {
    published: day(published!), // the build refuses an article without a day
    updated: updated ? day(updated) : undefined,
    next: all.length > 1 ? all[(all.findIndex((e) => e.href === page.slug) + 1) % all.length] : null,
    project: about ? { name: pageShortName(about), about: afterName(about.h1), href: about.slug } : null,
  };
}

function articleAbout(page: Page): ArticleLink | null {
  const about = Object.values(content.pages)
    .filter((p) => p.lang === page.lang && p.meta.project === unPt(page.slug) && p.meta.published)
    .sort((a, b) => b.meta.published!.localeCompare(a.meta.published!))[0];
  if (!about) return null;
  const { published, dek } = about.meta;
  return { title: about.h1, dek: dek!, href: about.slug, minutes: about.reading!.minutes, cover: about.cover, published: { iso: published!, text: formatDate(published!, page.lang) } };
}

export function desktopData(slug: string): DesktopData {
  const page = getPage(slug);
  const en = unPt(slug);
  const work = listing(page.lang, "work");
  const projects = listing(page.lang, "projects");
  const kind = (/^\/(work|projects|notes)\/./.exec(en) || [])[1] as "work" | "projects" | "notes" | undefined;
  const notes = blogIsOpen() ? listPosts(page.lang) : [];
  const list = kind ? { work, projects, notes }[kind] : [];
  const at = list.findIndex((x) => x.slug === page.slug);
  const mirror = getPage(mirrorOf(page));
  return {
    // The Markdown mirror is served by its own route; the desktop does not need a second copy of the text.
    page: { ...page, md: "" },
    ui: content.ui[page.lang],
    visuals: visualsFor(page, content.pages[en], content.visuals[en]),
    work,
    projects,
    notes,
    next: kind && at >= 0 && (kind !== "notes" || list.length > 1) ? { ...list[(at + 1) % list.length], kind } : null,
    mirror: { slug: mirror.slug, sections: mirror.sections.map((s) => s.id) },
    brand: scaleSvg(content.marca["nome-tela"], 2),
    whoami: plain(getPage(inLang("/", page.lang)).h1),
    date: datedOf(page),
    brandGrid: isBlog(en) || isPost(en) ? content.marca.simbolo : [],
    blog: isBlog(en) ? timeline(page.lang) : null,
    post: isPost(en) ? postData(page) : null,
    article: articleAbout(page),
    gallery: galleryOf(page),
    covers: en === "/" || en === "/projects" ? coversOf(page.lang) : {},
  };
}
