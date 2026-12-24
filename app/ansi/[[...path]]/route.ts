import { content } from "@/lib/content";
import { ansiPage } from "@/lib/pages/ansi";
import { alternates } from "@/lib/seo";

// Every page as text for a terminal, reached at the page's own address by curl, wget and HTTPie through the
// rewrites in next.config.ts. Not for search results: noindex, with the HTML page as canonical.
export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(content.pages).map((slug) => ({ path: slug.split("/").filter(Boolean) }));

export async function GET(_: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const slug = `/${((await params).path || []).join("/")}`;
  if (!Object.hasOwn(content.pages, slug)) return new Response("Not found\n", { status: 404 });
  const page = content.pages[slug];
  return new Response(ansiPage(page), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      Vary: "User-Agent",
      "X-Robots-Tag": "noindex, follow",
      Link: `<${alternates(page).canonical}>; rel="canonical"`,
    },
  });
}
