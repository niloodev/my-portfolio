// The real screenshots of the projects in the language of the page (career-kb: copy/_data/prints.json). Server only.
import type { Cover, Shot, ShotSet } from "@/components/desktop/data";
import { content, getPage } from "@/lib/content";
import type { Page, PrintData } from "@/lib/content/types";
import { WITH_PRINTS } from "@/lib/desk/screens";
import { plain } from "@/lib/markdown";
import { formatDate, inLang, unPt, type Lang } from "@/lib/site";

const shot = (p: PrintData, lang: Lang): Shot => ({
  id: p.id,
  src: p.src[lang],
  width: p.width,
  height: p.height,
  clip: p.clip,
  alt: p.alt[lang],
  caption: p.caption[lang],
  note: p.note?.[lang],
});

export function galleryOf(page: Page): ShotSet | null {
  const g = content.prints[unPt(page.slug)];
  if (!g) return null;
  return {
    version: g.version,
    captured: { iso: g.captured, text: formatDate(g.captured, page.lang) },
    shots: g.prints.map((p) => shot(p, page.lang)),
  };
}

export const coversOf = (lang: Lang): Record<string, Cover> =>
  Object.fromEntries(
    WITH_PRINTS.map((slug) => {
      const { prints, cover } = content.prints[slug];
      const { src, width, height, alt } = shot(prints.find((p) => p.id === cover?.id) ?? prints[0], lang);
      return [slug, { src, width, height, alt, from: cover?.from, href: inLang(slug, lang), about: plain(getPage(inLang(slug, lang)).h1).replace(/^[^:]*: /, "") }];
    }),
  );
