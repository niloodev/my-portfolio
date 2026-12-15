import type { MetadataRoute } from "next";
import { content } from "@/lib/content";
import { alternates } from "@/lib/seo";

// The 36 URLs with their en / pt-BR / x-default alternates and the real lastmod of each language.
// No changefreq or priority (handoff-etapa2 §5).
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(content.pages)
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map((page) => {
      const { canonical, languages } = alternates(page);
      return { url: canonical, lastModified: page.lastmod, alternates: { languages } };
    });
}
