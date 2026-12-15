import { SitePage } from "@/components/SitePage";
import { getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";

const SLUG = "/pt/projects";
export const generateMetadata = () => metadataFor(getPage(SLUG));
export default function Page() {
  return <SitePage slug={SLUG} />;
}
