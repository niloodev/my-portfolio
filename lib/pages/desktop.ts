// Builds the desktop's data for one page on the server (see components/desktop/data.ts).
import type { DesktopData } from "@/components/desktop/data";
import { content, getPage, listing, mirrorOf } from "@/lib/content";
import { scaleSvg } from "@/lib/brand";
import { visualsFor } from "@/lib/desk/screens";
import { datedOf } from "@/lib/seo";
import { coversOf, galleryOf } from "@/lib/prints";
import { plain } from "@/lib/markdown";
import { inLang, unPt } from "@/lib/site";

export function desktopData(slug: string): DesktopData {
  const page = getPage(slug);
  const en = unPt(slug);
  const work = listing(page.lang, "work");
  const projects = listing(page.lang, "projects");
  const kind = (/^\/(work|projects)\/./.exec(en) || [])[1] as "work" | "projects" | undefined;
  const list = kind === "work" ? work : kind === "projects" ? projects : [];
  const at = list.findIndex((x) => x.slug === page.slug);
  const mirror = getPage(mirrorOf(page));
  return {
    // The Markdown mirror is served by its own route; the desktop does not need a second copy of the text.
    page: { ...page, md: "" },
    ui: content.ui[page.lang],
    visuals: visualsFor(page, content.pages[en], content.visuals[en]),
    work,
    projects,
    next: kind && at >= 0 ? { ...list[(at + 1) % list.length], kind } : null,
    mirror: { slug: mirror.slug, sections: mirror.sections.map((s) => s.id) },
    brand: scaleSvg(content.marca["nome-tela"], 2),
    whoami: plain(getPage(inLang("/", page.lang)).h1),
    date: datedOf(page),
    gallery: galleryOf(page),
    covers: en === "/" || en === "/projects" ? coversOf(page.lang) : {},
  };
}
