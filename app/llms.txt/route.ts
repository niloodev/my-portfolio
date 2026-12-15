import { content } from "@/lib/content";

// /llms.txt from career-kb copy/llms.txt.md (everything below the production note), PT as a section inside.
export const dynamic = "force-static";

export function GET() {
  return new Response(content.llms, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
