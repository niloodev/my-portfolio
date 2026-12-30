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
  it("the ladder and the plan light one thing, and the blocks of a plan add up to the number in its lead", () => {
    for (const v of Object.values(content.visuals).flat()) {
      if (v.kind === "ladder") expect(v.rungs.filter((r) => r.lit), v.file).toHaveLength(1);
      if (v.kind !== "plan") continue;
      expect(v.rows.filter((r) => r.lit), v.file).toHaveLength(1);
      const total = String(v.rows.reduce((a, r) => a + r.count, 0));
      for (const lead of [v.lead.en, v.lead.pt]) expect(lead.match(/\d+/)?.[0], v.file).toBe(total);
      for (const r of v.rows) if (r.files) expect(r.files, r.action).toHaveLength(r.count);
    }
  });
  it("no production note reaches a page or llms.txt", () => {
    expect(JSON.stringify(content)).not.toContain("🛠");
  });
});
