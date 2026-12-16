import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { scaleSvg, symbolCells } from "@/lib/brand";
import { content } from "@/lib/content";

describe("brand", () => {
  it("the symbol is a 16 x 16 grid with ink only inside columns 1 to 14 (the 40% safe circle of avatars)", () => {
    const rows = content.marca.simbolo;
    expect(rows).toHaveLength(16);
    for (const r of rows) expect(r).toHaveLength(16);
    const cells = symbolCells(rows);
    expect(cells.length).toBeGreaterThan(0);
    for (const { x } of cells) expect(x >= 1 && x <= 14).toBe(true);
  });
  it("scales only by integers (a fractional scale makes uneven pixels)", () => {
    expect(scaleSvg('<svg width="14" height="6">', 2)).toBe('<svg width="28" height="12">');
    expect(() => scaleSvg('<svg width="14" height="6">', 1.5)).toThrow();
  });
  it("the favicon is the symbol on its dark tile, as generated from career-kb", () => {
    expect(readFileSync("app/icon.svg", "utf8").trim()).toBe(content.marca["simbolo-tela"]);
  });
});
