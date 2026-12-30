import type { MetadataRoute } from "next";
import { content } from "@/lib/content";
import { alternates, isListed, modified, pageKind } from "@/lib/seo";

// Every URL with their en / pt-BR / x-default alternates and the real lastmod of each language.
// No changefreq or priority (handoff-etapa2 §5).
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(content.pages)
    .filter(isListed)
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map((page) => {
      const { canonical, languages } = alternates(page);
      return { url: canonical, lastModified: ["blog", "post"].includes(pageKind(page)) ? modified(page) : page.lastmod, alternates: { languages } };
    });
}
