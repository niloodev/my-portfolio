import { content } from "@/lib/content";
import { alternates, mdPath } from "@/lib/seo";
import { SITE } from "@/lib/site";

// Markdown mirror of every page for agents (career-kb handoff-etapa2 §5), reached as /<page>.md through the
// rewrite in next.config.ts. Not for search results: noindex, with the HTML page as canonical.
export const dynamicParams = false;

const byPath = () => new Map(Object.values(content.pages).map((p) => [mdPath(p), p]));

export function generateStaticParams() {
  return [...byPath().keys()].map((p) => ({ path: p.replace(/\.md$/, "").split("/").filter(Boolean) }));
}

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const page = byPath().get(`/${path.join("/")}.md`);
  if (!page) return new Response("Not found", { status: 404 });
  const { canonical, languages } = alternates(page);
  const other = page.lang === "pt" ? languages.en : languages["pt-BR"];
  const body = [
    page.md.replace(/\]\(\//g, `](${SITE.url}/`),
    "",
    "---",
    `Canonical: ${canonical}`,
    `${page.lang === "pt" ? "In English" : "Em português"}: ${other}`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex, follow",
      Link: `<${canonical}>; rel="canonical"`,
    },
  });
}
