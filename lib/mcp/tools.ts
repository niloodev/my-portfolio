// The tools of https://www.niloo.dev/mcp: pure functions over the copy (no network, no storage, no model).
// Their names live here; the text agents read about them comes from career-kb (_data/mcp.json).
import { z } from "zod";
import { content, listing } from "@/lib/content";
import { blogIsOpen, withPosts } from "@/lib/content/notes";
import type { Page } from "@/lib/content/types";
import { plain } from "@/lib/markdown";
import { isBlog } from "@/lib/notes";
import { alternates, markdownDoc } from "@/lib/seo";
import { SITE, abs, inLang, unPt, type Lang } from "@/lib/site";
import { search } from "./search";

export const LIMITS = { query: 200, slug: 200, subject: 150, message: 2000 } as const;

/** An answer the agent can correct (an unknown slug): sent as a tool error, not as a protocol error. */
export class ToolError extends Error {}

const { params: about } = content.mcp;
const lang = z.enum(["en", "pt"]).optional().describe(about.lang);
const text = (max: number, description: string) => z.string().trim().min(1).max(max).describe(description);

type Tool<S extends z.ZodRawShape = z.ZodRawShape> = { name: string; input: S; run: (args: z.infer<z.ZodObject<S>>) => string };
const tool = <S extends z.ZodRawShape>(name: string, input: S, run: Tool<S>["run"]) => ({ name, input, run }) as unknown as Tool;

const pageAt = (slug: string): Page | undefined => (Object.hasOwn(content.pages, slug) ? content.pages[slug] : undefined);

/** A slug as people and agents write it: a full URL of the site, a .md path, no leading slash, a trailing slash or a #section. */
export function toSlug(raw: string) {
  const path = raw.trim().replace(/^https?:\/\/(www\.)?niloo\.dev/i, "").replace(/[?#].*$/, "").replace(/\.md$/, "").replace(/^\/+|\/+$/g, "");
  return `/${path}`.replace(/\/index$/, "") || "/";
}

const list = (l: Lang, kind: "work" | "projects") =>
  listing(l, kind)
    .map((x) => `- [${x.short}](${abs(x.slug)})${x.start ? ` (${x.start})` : ""}, slug: ${x.slug}`)
    .join("\n");

export const TOOLS: Tool[] = [
  tool("whoami", { lang }, ({ lang: l = "en" }) => {
    const page = content.pages[inLang("/about", l)];
    const bio = page.intro.find((b) => b.t === "p");
    return [
      `# ${plain(content.pages[inLang("/", l)].h1)}`,
      "",
      bio?.t === "p" ? plain(bio.text) : "",
      "",
      `- ${content.mcp[l].contact}: ${SITE.email}`,
      `- ${content.ui[l].about}: ${abs(page.slug)}`,
      ...(blogIsOpen() ? [`- ${plain(content.pages[inLang("/notes", l)].h1)}: ${abs(inLang("/notes", l))}`] : []),
      `- GitHub: ${SITE.github}`,
      `- npm: ${SITE.npm}`,
    ].join("\n");
  }),
  tool("list_work", { lang }, ({ lang: l = "en" }) => list(l, "work")),
  tool("list_projects", { lang }, ({ lang: l = "en" }) => list(l, "projects")),
  tool("get_page", { slug: text(LIMITS.slug, about.slug), lang }, ({ slug, lang: l }) => {
    const asked = toSlug(slug);
    // Without lang, the slug decides (/pt/about is Portuguese); with it, the same page in that language.
    const page = pageAt(l ? inLang(unPt(asked), l) : asked);
    if (!page) throw new ToolError(content.mcp[l ?? "en"].noPage);
    return markdownDoc(page);
  }),
  tool("search", { query: text(LIMITS.query, about.query), lang }, ({ query, lang: l = "en" }) => {
    const hits = search(Object.values(content.pages).filter((p) => p.lang === l).map((p) => (isBlog(p.slug) ? withPosts(p) : p)), query);
    if (!hits.length) return content.mcp[l].noResults;
    return hits
      .map((h) => `- [${h.page}${h.section ? `: ${h.section}` : ""}](${alternates(content.pages[h.slug]).canonical}${h.anchor})\n  ${h.excerpt}`)
      .join("\n");
  }),
  tool(
    "draft_contact_message",
    { subject: text(LIMITS.subject, about.subject), message: text(LIMITS.message, about.message), lang },
    ({ subject, message, lang: l = "en" }) => {
      const t = content.mcp[l];
      const oneLine = subject.replace(/\s+/g, " ");
      const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(oneLine)}&body=${encodeURIComponent(message)}`;
      return [t.notSent, "", `To: ${SITE.email}`, `Subject: ${oneLine}`, "", message, "", `${t.openDraft}: ${mailto}`].join("\n");
    },
  ),
];
