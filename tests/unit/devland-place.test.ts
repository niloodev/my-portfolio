import { describe, expect, it } from "vitest";
import { type Box, NARROW, type PinId, place } from "@/lib/devland/place";
import type { Spot, Spots } from "@/lib/devland/scene";

const SPOTS: Spot[] = ["ram", "containers", "disk", "sessions", "frog", "bug", "duck", "robot", "board", "dev", "tasks", "agents", "swamp", "side", "feet", "card", "window0", "window1", "window2", "window3"];
/** Always the same "random" points. */
const points = (seed: number, room: Box) => {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Object.fromEntries(SPOTS.map((s) => [s, { x: next() * room.w, y: next() * room.h }])) as Spots;
};
const SIZES: Partial<Record<PinId, Box>> = {
  bubble: { w: 260, h: 60 }, "chip:ram": { w: 130, h: 44 }, "chip:containers": { w: 190, h: 44 }, "chip:disk": { w: 120, h: 44 }, "chip:sessions": { w: 180, h: 44 },
  "mark:0": { w: 60, h: 24 }, "mark:1": { w: 60, h: 24 }, card: { w: 330, h: 260 },
};
const marks = [{ spot: "window0" as Spot }, { spot: "window1" as Spot }];

describe("devland.3d labels", () => {
  it("never overlap and never leave the scene, wherever the camera is", () => {
    const room = { w: 1440, h: 812 };
    for (let seed = 1; seed < 400; seed++) {
      const at = place({ where: points(seed, room), room, far: true, by: "frog", marks, size: (id) => SIZES[id] });
      const boxes = [...at].filter(([id]) => id !== "card").map(([id, p]) => ({ ...p, ...SIZES[id]! }));
      expect(boxes).toHaveLength(7);
      for (const [i, a] of boxes.entries()) {
        expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= room.w && a.y + a.h <= room.h).toBe(true);
        for (const b of boxes.slice(i + 1)) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `seed ${seed}`).toBe(true);
      }
    }
  });

  it("keeps the card whole on the screen, large or small", () => {
    for (const room of [{ w: 1440, h: 812 }, { w: 1024, h: 500 }, { w: 390, h: 740 }])
      for (let seed = 1; seed < 60; seed++) {
        const card = { w: Math.min(330, room.w - 16), h: 260 };
        const { x, y } = place({ where: points(seed, room), room, far: false, by: "frog", marks: [], size: (id) => (id === "card" ? card : undefined) }).get("card")!;
        expect(x >= 0 && y >= 0 && x + card.w <= room.w && y + card.h <= room.h).toBe(true);
      }
  });

  it("opens the card on the other side of the frog when there is no room, instead of over it", () => {
    const room = { w: 1000, h: 550 }, where = { ...points(7, room), frog: { x: 640, y: 300 }, side: { x: 700, y: 330 } };
    const x = (far: boolean, w: number) => place({ where, room: { ...room, w }, far, by: "frog", marks: [], size: (id) => (id === "card" ? { w: 330, h: 260 } : undefined) }).get("card")!.x;
    expect(x(true, 1000)).toBe(250);
    expect(x(true, 1200)).toBe(700);
    expect(x(false, 1000)).toBe(654);
  });

  it("puts the words over who speaks, and beside the frog when it is close", () => {
    const room = { w: 1440, h: 812 }, where = { ...points(7, room), frog: { x: 900, y: 500 }, robot: { x: 300, y: 400 }, side: { x: 960, y: 480 } };
    const bubble = (far: boolean, by: "frog" | "robot") => place({ where, room, far, by, marks: [], size: (id) => (id === "bubble" ? SIZES.bubble : undefined) }).get("bubble")!;
    expect(bubble(true, "frog")).toMatchObject({ at: "over", x: 770 });
    expect(bubble(false, "robot")).toMatchObject({ at: "over", x: 170 });
    expect(bubble(false, "frog")).toMatchObject({ at: "side", x: 970 });
  });

  it("leaves only the signs on a narrow screen, where the problems are a list", () => {
    const room = { w: NARROW - 1, h: 700 }, at = place({ where: points(3, room), room, far: true, by: "frog", marks: [], size: () => ({ w: 20, h: 22 }) });
    expect([...at.keys()].filter((k) => /^(chip|sign)/.test(k)).sort()).toEqual(["sign:containers", "sign:disk", "sign:ram", "sign:sessions"]);
  });
});
