// One page of the site, on the server: its JSON-LD and the desktop, rendered with every word in the HTML.
import type { Dated } from "@/components/content/Blocks";
import { Desktop } from "@/components/desktop/Desktop";
import type { Page } from "@/lib/content/types";
import { desktopData } from "@/lib/pages/desktop";
import { formatDate, isCaseOrProject, jsonLd, ldScript } from "@/lib/seo";
import { getPage } from "@/lib/content";

export const datedOf = (page: Page): Dated | undefined =>
  isCaseOrProject(page) && page.meta.published ? { iso: page.meta.published, text: formatDate(page.meta.published, page.lang) } : undefined;

export function SitePage({ slug }: { slug: string }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldScript(jsonLd(getPage(slug))) }} />
      <Desktop data={desktopData(slug)} />
    </>
  );
}
