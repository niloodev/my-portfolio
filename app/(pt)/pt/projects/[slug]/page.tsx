import { SitePage } from "@/components/SitePage";
import { childSlugs, getPage } from "@/lib/content";
import { metadataFor } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => childSlugs("projects").map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return metadataFor(getPage(`/pt/projects/${slug}`));
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <SitePage slug={`/pt/projects/${slug}`} />;
}
