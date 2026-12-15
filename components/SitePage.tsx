// One page of the site, on the server: its JSON-LD and the desktop, rendered with every word in the HTML.
import { Desktop } from "@/components/desktop/Desktop";
import { getPage } from "@/lib/content";
import { desktopData } from "@/lib/pages/desktop";
import { jsonLd, ldScript } from "@/lib/seo";

export function SitePage({ slug }: { slug: string }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldScript(jsonLd(getPage(slug))) }} />
      <Desktop data={desktopData(slug)} />
    </>
  );
}
