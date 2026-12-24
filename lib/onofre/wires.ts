// Where the lines of the map go: from the edge of one box to the edge of another, with right angles.
import type { Node } from "./story";

export type Box = { x: number; y: number; w: number; h: number };
export type Point = [number, number];
/** `from`: it goes up or down, and this is how far along the edge of the box above it is, from 0 to 1. */
type Wire = { a: Node; b: Node; from?: number };

export const WIRES: Wire[] = [
  { a: "slack", b: "me" },
  { a: "me", b: "code" },
  { a: "code", b: "notes" },
  { a: "code", b: "rules" },
  { a: "code", b: "menu" },
  { a: "me", b: "db", from: 0.25 },
  { a: "db", b: "person" },
  { a: "person", b: "me", from: 0.5 },
  { a: "person", b: "worker" },
  { a: "worker", b: "channel" },
];
export const wireId = ({ a, b }: Pick<Wire, "a" | "b">) => `${a}-${b}`;

const mid = (from: number, to: number) => (from + to) / 2;
const straight = (points: Point[]) => points.filter((p, i) => !i || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);

export function wire(a: Box, b: Box, from?: number): Point[] {
  if (from === undefined && (b.x >= a.x + a.w || a.x >= b.x + b.w)) {
    const right = b.x > a.x, x0 = right ? a.x + a.w : a.x, x1 = right ? b.x : b.x + b.w;
    const y0 = a.y + a.h / 2, y1 = b.y + b.h / 2;
    if (Math.abs(y0 - y1) < 4) return [[x0, y0], [x1, y0]]; // half a pixel is not a corner
    return straight([[x0, y0], [mid(x0, x1), y0], [mid(x0, x1), y1], [x1, y1]]);
  }
  const down = b.y > a.y, y0 = down ? a.y + a.h : a.y, y1 = down ? b.y : b.y + b.h;
  const x0 = a.x + a.w * (down ? (from ?? 0.5) : 0.5), x1 = b.x + b.w * (down ? 0.5 : (from ?? 0.5));
  return straight([[x0, y0], [x0, mid(y0, y1)], [x1, mid(y0, y1)], [x1, y1]]);
}

/** The points of a way over the map, and how far along it each one is, from 0 to 1. */
export function travel(nodes: Node[], lines: Map<string, Point[]>): { at: Point; offset: number }[] {
  const points = nodes.slice(1).flatMap((b, i) => lines.get(`${nodes[i]}-${b}`) ?? lines.get(`${b}-${nodes[i]}`)?.toReversed() ?? []);
  const far = points.map((p, i) => (i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0));
  const total = far.reduce((sum, d) => sum + d, 0) || 1;
  let sum = 0;
  return points.map((at, i) => ({ at, offset: Math.min(1, (sum += far[i]) / total) }));
}
