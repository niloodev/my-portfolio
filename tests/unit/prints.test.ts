import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { content, getPage } from "@/lib/content";
import { LOGO, WITH_PRINTS } from "@/lib/desk/screens";
import { coversOf, galleryOf } from "@/lib/prints";
import { jsonLd } from "@/lib/seo";

const pub = (src: string) => join(process.cwd(), "public", src);

describe("prints", () => {
  it("the projects with prints are the ones the desks know", () => {
    expect(Object.keys(content.prints).sort()).toEqual([...WITH_PRINTS].sort());
    expect(content.prints[LOGO.slug]).toBeUndefined();
  });
  it("each print has its file, and no file is left without a print", () => {
    for (const [slug, g] of Object.entries(content.prints)) {
      const used = g.prints.flatMap((p) => [p.src.en, p.src.pt, ...(p.clip ?? [])]);
      for (const src of used) expect(existsSync(pub(src)), src).toBe(true);
      expect(readdirSync(pub(slug)).map((f) => `${slug}/${f}`).sort()).toEqual([...new Set(used)].sort());
    }
  });
  it("the files carry no metadata (EXIF or XMP)", () => {
    for (const g of Object.values(content.prints))
      for (const p of g.prints) expect(readFileSync(pub(p.src.en)).toString("latin1", 12, 16), p.src.en).toBe("VP8 ");
  });
  it("a page gets the words of its language, and where the data came from stays out of the site", () => {
    expect(galleryOf(getPage("/pt/projects/vee"))!.captured.text).toBe("24 de dezembro de 2026");
    expect(galleryOf(getPage("/projects/lycaria"))).toBeNull();
    expect(Object.keys(coversOf("en"))).toEqual(WITH_PRINTS);
    expect(JSON.stringify(content.prints)).not.toContain('"source"');
  });
  it("the cover is the first print, unless the career-kb names another", () => {
    const covers = coversOf("en");
    expect(covers["/projects/vee"].src).toBe(content.prints["/projects/vee"].prints[0].src.en);
    expect(covers["/projects/vee"].from).toBeUndefined();
    expect(covers["/projects/frog-devland"].src).toContain("/permission.en.");
    expect(covers["/projects/frog-devland"].from).toBe("bottom");
  });
  it("the structured data of an app lists its screenshots", () => {
    const graph = jsonLd(getPage("/projects/vee"))["@graph"] as Record<string, unknown>[];
    const app = graph.find((n) => n["@type"] === "SoftwareApplication")!;
    expect(app.screenshot).toHaveLength(content.prints["/projects/vee"].prints.length);
  });
});
