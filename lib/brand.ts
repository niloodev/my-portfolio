// The brand mark (career-kb canais/marca): pixel art, always at an integer scale so every pixel has the same size.

/** The same SVG k times larger (k must be an integer: a fractional scale makes uneven pixels). */
export function scaleSvg(svg: string, k: number) {
  if (!Number.isInteger(k) || k < 1) throw new Error(`scaleSvg: the scale must be an integer >= 1, got ${k}`);
  return svg.replace(/width="([\d.]+)" height="([\d.]+)"/, (_, w: string, h: string) => `width="${Number(w) * k}" height="${Number(h) * k}"`);
}

/** The filled cells of the symbol's pixel grid ("G" = ink), for drawing it with plain boxes (OG image, apple icon). */
export const symbolCells = (rows: string[]) =>
  rows.flatMap((row, y) => [...row].map((ch, x) => (ch === "G" ? { x, y } : null)).filter((c): c is { x: number; y: number } => c !== null));

/** Rows of a brand SVG as pixels (its own viewBox grid), for drawing it as text. It has only 1 px rects and straight paths. */
export function svgPixels(svg: string): boolean[][] {
  const [x0, y0, w, h] = (svg.match(/viewBox="([^"]+)"/)?.[1] || "0 0 0 0").split(" ").map(Number);
  const rects = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)].map((m) => m.slice(1).map(Number));
  const shapes = [...svg.matchAll(/ d="([^"]+)"/g)].flatMap((m) =>
    m[1].split("M").slice(1).map((s) => [...s.matchAll(/(-?\d+) (-?\d+)/g)].map((p) => [Number(p[1]), Number(p[2])])),
  );
  // Even-odd test at the center of the pixel, against the vertical edges to its right.
  const inside = (pts: number[][], x: number, y: number) =>
    pts.filter(([ax, ay], i) => {
      const [bx, by] = pts[(i + 1) % pts.length];
      return ax === bx && ax > x && Math.min(ay, by) < y && Math.max(ay, by) > y;
    }).length % 2 === 1;
  return Array.from({ length: h }, (_, r) =>
    Array.from({ length: w }, (_, c) => {
      const x = x0 + c, y = y0 + r;
      return rects.some(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh) || shapes.some((s) => inside(s, x + 0.5, y + 0.5));
    }),
  );
}
