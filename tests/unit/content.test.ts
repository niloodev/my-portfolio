import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import { slugify } from "@/lib/markdown";
import { dropNotes } from "../../scripts/notes.mjs";

describe("content build", () => {
  it("anchors (built by scripts/build-content.mjs) are what lib/markdown's slugify makes of each title", () => {
    for (const page of Object.values(content.pages))
      for (const s of page.sections) expect(s.id, `${page.slug} "${s.title}"`).toBe(slugify(s.title));
  });
  it("drops a production note with all the lines of its blockquote, and nothing else", () => {
    const lines = ["# Title", "> 🛠 a note", "> that goes on", "", "> A real quote", "text"];
    expect(dropNotes(lines)).toEqual(["# Title", "", "> A real quote", "text"]);
  });
  it("no production note reaches a page or llms.txt", () => {
    expect(JSON.stringify(content)).not.toContain("🛠");
  });
});
