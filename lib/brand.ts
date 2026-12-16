// The brand mark (career-kb canais/marca): pixel art, always at an integer scale so every pixel has the same size.

/** The same SVG k times larger (k must be an integer: a fractional scale makes uneven pixels). */
export function scaleSvg(svg: string, k: number) {
  if (!Number.isInteger(k) || k < 1) throw new Error(`scaleSvg: the scale must be an integer >= 1, got ${k}`);
  return svg.replace(/width="([\d.]+)" height="([\d.]+)"/, (_, w: string, h: string) => `width="${Number(w) * k}" height="${Number(h) * k}"`);
}

/** The filled cells of the symbol's pixel grid ("G" = ink), for drawing it with plain boxes (OG image, apple icon). */
export const symbolCells = (rows: string[]) =>
  rows.flatMap((row, y) => [...row].map((ch, x) => (ch === "G" ? { x, y } : null)).filter((c): c is { x: number; y: number } => c !== null));
