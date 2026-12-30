import { SitePage } from "@/components/SitePage";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";

const SLUG = "/pt/notes";
export const generateMetadata = () => metadataFor(getPage(SLUG));
export default function Page() {
  return <SitePage slug={SLUG} />;
}
