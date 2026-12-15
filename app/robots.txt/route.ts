import { SITE } from "@/lib/site";

// Everything open, with explicit groups for AI crawlers (career-kb arquitetura.md §6, decided 2026-12-15).
// A route handler instead of robots.ts: MetadataRoute.Robots has no field for Content-Signal.
export const dynamic = "force-static";

const AI_BOTS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-User", "Claude-SearchBot",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider",
  "meta-externalagent", "Amazonbot", "DuckAssistBot", "MistralAI-User",
];

export function GET() {
  const body = [
    "# niloo.dev: every page is open to search engines and AI agents.",
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "Allow: /",
    "",
    ...AI_BOTS.map((bot) => `User-agent: ${bot}`),
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "Allow: /",
    "",
    `Sitemap: ${SITE.url}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
