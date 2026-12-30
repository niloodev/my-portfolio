// The port of the desk rules must behave exactly like the frozen prototype (design/prototype/app.js):
// this loads the prototype's own functions and compares them on every page, at every desk size.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import type { Page } from "@/lib/content/types";
import { buildScreens, nameScreens, packColumns, shortName, shortTitle, visualsFor } from "@/lib/desk/screens";
import { unPt } from "@/lib/site";

const src = readFileSync("design/prototype/app.js", "utf8").split("\n");
const from = (start: RegExp, end: RegExp) => {
  const a = src.findIndex((l) => start.test(l));
  const b = src.findIndex((l, i) => i > a && end.test(l));
  return src.slice(a, b + 1).join("\n");
};
type Proto = {
  buildScreens: (page: Page, heroSolo: boolean, f: number, vis: unknown[], hasNext: boolean) => unknown[];
  visualsFor: (page: Page, content: unknown) => unknown[];
  shortTitle: (t: string, after?: boolean) => string;
  shortName: (s: string) => string;
  packColumns: (secs: { w: number }[], k: number) => { w: number }[][];
};
const proto = new Function(
  "VISUALS",
  [
    from(/^const IMAGES = \{/, /^\};/).replace(/assets\/projects/g, "/projects"),
    from(/^const unPt = /, /^\s*return list;/) + "\n}",
    from(/^function packColumns/, /^\s*return best\.all;/) + "\n}",
    "return { buildScreens, visualsFor, shortTitle, shortName, packColumns };",
  ].join("\n"),
)(content.visuals) as Proto;

const pages = Object.values(content.pages);
const sizes = [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3];
// `solo` is truthy in the prototype (sometimes the part number); only its truth matters.
const shape = (list: unknown[]) => JSON.parse(JSON.stringify(list, (k, v) => (k === "solo" ? !!v : v)));

describe("parity with the prototype", () => {
  it("places the same visuals in every page", () => {
    for (const p of pages) {
      const mine = visualsFor(p, content.pages[unPt(p.slug)], content.visuals[unPt(p.slug)]);
      expect(shape(mine), p.slug).toEqual(shape(proto.visualsFor(p, content)));
    }
  });
  it("builds the same screens on every page at every desk size", () => {
    for (const p of pages) {
      const home = unPt(p.slug) === "/";
      const heroSolo = home || unPt(p.slug) === "/projects";
      const hasNext = /^\/(work|projects)\/./.test(unPt(p.slug));
      const vis = visualsFor(p, content.pages[unPt(p.slug)], content.visuals[unPt(p.slug)]);
      for (const f of sizes) {
        expect(shape(buildScreens(p, heroSolo, f, vis, hasNext)), `${p.slug} @ ${f}`).toEqual(
          shape(proto.buildScreens(p, heroSolo, f, shape(vis), hasNext)),
        );
      }
    }
  });
  it("names windows and tabs the same way", () => {
    for (const p of pages) {
      for (const s of p.sections) {
        expect(shortName(s.id)).toBe(proto.shortName(s.id));
        expect(shortTitle(s.title)).toBe(proto.shortTitle(s.title));
        expect(shortTitle(s.title, true)).toBe(proto.shortTitle(s.title, true));
      }
    }
  });
  it("packs columns the same way", () => {
    const ws = [[300], [300, 900], [1200, 200, 400, 800], [500, 500, 500, 500, 500], [2400, 100, 100, 900, 50, 700]];
    for (const w of ws) for (const k of [2, 3]) {
      const items = w.map((x, i) => ({ id: i, w: x }));
      expect(packColumns(items, k)).toEqual(proto.packColumns(items, k));
    }
  });
});

describe("screens", () => {
  it("never leaves next.md alone on the last screen of a case or project", () => {
    for (const p of pages.filter((x) => /^\/(work|projects)\/./.test(unPt(x.slug)))) {
      for (const f of sizes) {
        const list = buildScreens(p, false, f, visualsFor(p, content.pages[unPt(p.slug)], content.visuals[unPt(p.slug)]), true);
        const last = list[list.length - 1];
        expect(last.secs.some((s) => !s.intoNext), `${p.slug} @ ${f}`).toBe(true);
      }
    }
  });
  it("gives the tadpole-kit page the same screens in both languages on a small laptop", () => {
    const [en, pt] = ["", "/pt"].map((l) => {
      const p = content.pages[`${l}/projects/tadpole-kit`];
      return buildScreens(p, false, 0.7, visualsFor(p, content.pages[unPt(p.slug)], content.visuals[unPt(p.slug)]), true).map((s) => s.secs.length);
    });
    expect(pt).toEqual(en);
  });
  it("names every screen with a non-empty tab", () => {
    for (const p of pages) {
      const named = nameScreens(buildScreens(p, false, 1, [], /^\/(work|projects)\/./.test(unPt(p.slug))), "Overview");
      for (const sc of named) expect(sc.label.trim(), p.slug).not.toBe("");
    }
  });
});
