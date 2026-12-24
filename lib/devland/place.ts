// Where everything that is pinned to the scene of devland.3d goes, moved apart when two would overlap.
// Pure: it takes the points of the scene and the sizes of what the page shows, and gives back positions.
import type { Pick, Spot, Spots } from "./scene";
import { type Problem, PROBLEMS } from "./story";

export type Box = { w: number; h: number };
/** `tail` is where the point of a balloon goes, `at` the side it is on. */
export type Placed = { x: number; y: number; tail?: number; at?: "over" | "side" | "under" };
export const SECRETS = ["frog", "bug", "duck", "robot", "board"] as const satisfies Pick[];
/** The other two islands say their names in the labels of their problems. */
export const NAMED = ["tasks", "swamp"] as const;
/** Under this width the problems are a list under the scene, and only a sign stays on each one. */
export const NARROW = 640;
export type PinId = "bubble" | "feed" | "card" | `chip:${Problem}` | `sign:${Problem}` | `name:${(typeof NAMED)[number]}` | `secret:${(typeof SECRETS)[number]}` | `mark:${number}`;

type Input = {
  where: Spots;
  room: Box;
  /** All the islands are in view. */
  far: boolean;
  by: "frog" | "robot";
  marks: { spot: Spot }[];
  /** The size of something, or nothing when it is hidden. */
  size: (id: PinId) => Box | undefined;
};
const GAP = 12;
const between = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));

export function place({ where, room: { w, h }, far, by, marks, size }: Input) {
  const out = new Map<PinId, Placed>(), taken: (Box & { x: number; y: number })[] = [], narrow = w < NARROW;
  const label = (id: PinId, spot: Spot, gap: number, at?: Placed["at"]) => {
    const box = size(id);
    if (!box) return;
    const inside = (x: number, y: number) => ({ x: between(x, 8, w - box.w - 8), y: between(y, 8, h - box.h - 8) });
    const free = (p: { x: number; y: number }) => taken.every((o) => p.x >= o.x + o.w + GAP || p.x + box.w + GAP <= o.x || p.y >= o.y + o.h + GAP || p.y + box.h + GAP <= o.y);
    // where it belongs, or the closest place that is free around the ones already there
    const want = inside(where[spot].x - box.w / 2, where[spot].y - box.h - gap);
    const xs = [want.x, ...taken.flatMap((o) => [o.x - box.w - GAP, o.x + o.w + GAP])], ys = [want.y, ...taken.flatMap((o) => [o.y - box.h - GAP, o.y + o.h + GAP])];
    const off = (p: { x: number; y: number }) => Math.abs(p.x - want.x) + (p.y > want.y ? 6 : 1) * Math.abs(p.y - want.y); // lower, it would point at something else
    const { x, y } = xs.flatMap((a) => ys.map((b) => inside(a, b))).filter(free).sort((a, b) => off(a) - off(b))[0] ?? want;
    taken.push({ x, y, ...box });
    out.set(id, { x, y, tail: between(where[spot].x - x, 14, box.w - 14), at });
  };
  // From far, or when it is the robot, who speaks has the words over the head. Close, over the frog is what it talks
  // about: the words go to where the card opens.
  const over = far || by === "robot";
  if (over) label("bubble", by, 14, "over");
  for (const id of over ? (["feed"] as const) : (["bubble", "feed"] as const)) {
    const box = size(id);
    if (!box) continue;
    const x = narrow ? between(where.feet.x - box.w / 2, 8, w - box.w - 8) : Math.min(w - box.w - 16, where.side.x + 10);
    const y = narrow ? where.feet.y + 12 : Math.max(16, where.side.y - box.h / 2);
    taken.push({ x, y, ...box });
    out.set(id, { x, y, tail: where.feet.x - x, at: narrow ? "under" : "side" });
  }
  for (const p of [...PROBLEMS].sort((a, b) => where[a].y - where[b].y)) label(narrow ? `sign:${p}` : `chip:${p}`, p, narrow ? 2 : 12);
  marks.forEach(({ spot }, i) => label(`mark:${i}`, spot, spot === "card" ? -30 : 6));
  const pin = (id: PinId, spot: Spot, up: (box: Box) => number) => {
    const box = size(id);
    if (box) out.set(id, { x: where[spot].x - box.w / 2, y: where[spot].y - up(box) });
  };
  for (const id of NAMED) pin(`name:${id}`, id, (box) => (id === "tasks" ? box.h : -14));
  for (const id of SECRETS) pin(`secret:${id}`, id, (box) => (id === "frog" ? 0 : box.h / 2));
  const card = size("card");
  // From far the frog is at the right end: a card with no room there opens on its other side, never over it.
  const left = 2 * where.frog.x - where.side.x - (card?.w ?? 0), flip = far && card && where.side.x + card.w + 16 > w && left >= 8;
  if (card)
    out.set("card", {
      x: narrow ? 8 : flip ? left : Math.min(w - card.w - 16, where.side.x),
      y: narrow ? Math.max(8, h - card.h - 8) : Math.max(8, Math.min(h - card.h - 16, Math.max(16, where.side.y - card.h * 0.4))),
    });
  return out;
}
