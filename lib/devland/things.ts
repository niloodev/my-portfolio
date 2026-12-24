// What stands on the islands of devland.3d, in pixels of texture. The frog is an original design with the Wooglet's wide
// mouth and pink cheeks; no model or texture of any game is used.
import { Group } from "three";
import { type Atlas, type Face, grain, hash, type Paint, pick, plain, Sheet } from "./blocks";

/** A color of the design system by its token name (--frog-<name>): the lights and the screens. */
export type Palette = (token: string) => string;
export type Theme = "dev" | "tasks" | "agents" | "swamp";

const at = <T extends Group>(o: T, x: number, y: number, z: number) => {
  o.position.set(x, y, z);
  return o;
};
const SKIN = ["#6cc774", "#75d07d", "#7fd986", "#6cc774", "#88e08e"], SHADE = ["#4d9c5b", "#56a864", "#4d9c5b"], BELLY = ["#dfe6b8", "#e8edc6", "#d3dca8"];
const INK = "#14201a", CHEEK = "#e58ab8";
const DIRT = ["#8d6e55", "#987860", "#80634c", "#a5866c"], STONE = ["#80868e", "#8b9199", "#757b83", "#979da5"], SAND = ["#b59a68", "#c2a874", "#a88d5c"], WOOD = ["#9a7448", "#a67f51", "#8d693f"], DARK = ["#33393f", "#3a4148", "#2d3338"];
const TOPS: Record<Theme, string[]> = {
  dev: ["#7db36a", "#88bf74", "#74a962", "#94ca80"],
  tasks: ["#d0a94e", "#dbb65c", "#c49c43", "#e5c36e"],
  agents: ["#5f9fa8", "#6aabb4", "#55929b", "#7ab9c0"],
  swamp: ["#6fae62", "#7aba6c", "#66a259", "#86c578"],
};

export function things(atlas: Atlas, color: Palette) {
  const sheet = () => new Sheet(atlas);
  const GREEN = color("green"), AMBER = color("amber"), AZURE = color("azure"), SCREEN = "#0d1411";

  function frog() {
    const root = new Group(), head = new Group();
    const spots = new Set(["3,9", "4,9", "3,8", "10,4", "11,4", "11,5", "6,2", "12,10", "7,11"]);
    const body = sheet().box(0, 0, 0, 16, 5, 15, (f, u, v, w, h) => {
      if (f === "ny") return pick(BELLY, hash(u, v, 1));
      if (f === "py") return spots.has(`${u},${v}`) ? pick(SHADE, hash(u, v, 2)) : pick(SKIN, hash(u, v, 3));
      if (v < 2 || (f === "pz" && v < 3 && u > 1 && u < w - 2)) return pick(BELLY, hash(u, v, 4));
      return pick(v === 2 && h > 3 ? SHADE : SKIN, hash(u, v, 5));
    }).mesh();
    const skull = sheet().box(0, 0, 0, 16, 4, 14, (f, u, v, w) => {
      if (f === "ny") return "#a8475f";
      if (f === "py") return hash(u, v, 9) > 0.93 ? SHADE[0] : pick(SKIN, hash(u, v, 6));
      if (v === 0) return INK;
      if (f === "pz" && v === 1 && (u === 1 || u === 2 || u === w - 2 || u === w - 3)) return CHEEK;
      if (f === "pz" && v === 2 && (u === 6 || u === 9)) return SHADE[0];
      return pick(SKIN, hash(u, v, 7));
    }).mesh();
    head.add(at(skull, 0, 0, 7));
    const lids = [-1, 1].map((s) => {
      // one eye per side, on the front only: painted on the side too, it reads as two
      const eye = sheet().box(0, 0, 0, 5, 4, 5, (f, u, v, w) => (f === "pz" && v >= 1 && v <= 2 && u >= 1 && u <= w - 2 ? (u === 1 && v === 2 ? "#ffffff" : INK) : pick(SKIN, hash(u, v, 11 + s)))).mesh();
      const lid = sheet().box(0, 0, 0, 5.2, 3.4, 5.2, grain(SKIN, 4)).mesh();
      head.add(at(eye, s * 5, 4, 9.2), at(lid, s * 5, 4.4, 9.2));
      return lid;
    });
    root.add(at(body, 0, 2, 0), at(head, 0, 7, -7));
    const limb = (w: number, h: number, d: number, seed: number) => sheet().box(0, 0, 0, w, h, d, (f, u, v) => pick(v === 0 && f !== "py" ? SHADE : SKIN, hash(u, v, seed))).mesh();
    const foot = (seed: number) => {
      const s = sheet().box(0, 0, 0, 5, 1, 4, grain(["#93e299", "#88d98f"], seed));
      for (const toe of [-2, 0, 2]) s.box(toe, 0, 3, 1, 1, 2, plain("#a5eba9"));
      return s.mesh();
    };
    for (const s of [-1, 1]) {
      const parts: [Group, number, number, number, number][] = [
        [limb(3, 5, 3, 21), s * 8, 0.6, 5, 0], [foot(1), s * 9, 0, 7, s * 0.45],
        [limb(4, 5, 8, 23), s * 9, 1, -3, s * 0.2], [foot(2), s * 10.5, 0, 0.5, s * 0.7],
      ];
      for (const [g, x, y, z, turn] of parts) {
        g.rotation.y = turn;
        root.add(at(g, x, y, z));
      }
    }
    return { root, head, lids };
  }

  function lilyPad(r: number) {
    const s = sheet();
    for (let x = -r; x < r; x++)
      for (let z = -r; z < r; z++) {
        const px = x + 0.5, pz = z + 0.5, d = Math.hypot(px, pz), a = Math.atan2(px, pz);
        if (d > r - hash(x, z, 1) * 0.8 || (Math.abs(a - 2.6) < 0.24 && d > 3)) continue;
        const vein = Math.abs(((a * 8) / (Math.PI * 2)) % 1) < 0.09 && d > 2, rim = d > r - 2;
        s.box(px, 0, pz, 1, rim ? 1.4 : 1, 1, plain(vein ? "#7cc97a" : rim ? "#2f7a3c" : pick(["#3f9a4b", "#48a554", "#3a9046"], hash(x, z, 2))));
      }
    return s.mesh();
  }
  function flower() {
    const s = sheet();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      s.box(Math.round(Math.sin(a) * 2.6), 0.6, Math.round(Math.cos(a) * 2.6), 2, 1.6 + (i % 2), 2, grain(["#f3a5cf", "#ec8fc2", "#f8bcdc"], i));
    }
    return s.box(0, 1, 0, 2, 2, 2, grain(["#f7cf55", "#ffdd6e"], 1)).mesh();
  }
  function water(r: number) {
    const s = sheet();
    for (let z = -r; z < r; z += 2) {
      const half = Math.round(Math.sqrt(r * r - (z + 1) ** 2));
      s.box(0, 0, z + 1, half * 2, 0.5, 2, (f, u, v) => (f === "py" ? pick(["#3b78cf", "#4484da", "#3b78cf", "#5596e6"], hash(Math.floor((u - half) / 3), v + z, 4)) : null));
    }
    return s.mesh(0.8);
  }

  /** A floating island of blocks of 8 pixels, about 80 wide, with its ground at y = 0. */
  function island(theme: Theme) {
    const B = 8, N = 5, seed = theme.length * 3 + theme.charCodeAt(0), pond = theme === "swamp";
    const wet = (x: number, z: number) => pond && Math.hypot(x + 0.5, z + 0.5) < 3.7;
    const solid = (x: number, y: number, z: number) => {
      if (y > 0 || y < -6) return false;
      const d = Math.hypot(x + 0.5, z + 0.5);
      return y === 0 ? d + hash(x, z, seed) * 0.9 < N && !wet(x, z) : d + hash(x, z, seed) * 0.9 < N + 0.2 + y * 0.72 + hash(x, y * 3, z + seed) * 0.7;
    };
    const s = sheet();
    for (let y = 0; y > -7; y--)
      for (let x = -7; x < 7; x++)
        for (let z = -7; z < 7; z++) {
          if (!solid(x, y, z)) continue;
          const open = !solid(x, y + 1, z), rock = y < -2 || (y === -2 && hash(x, z, 8) < 0.4);
          const hidden: Record<Face, boolean> = { px: solid(x + 1, y, z), nx: solid(x - 1, y, z), pz: solid(x, y, z + 1), nz: solid(x, y, z - 1), py: !open, ny: solid(x, y - 1, z) };
          s.box(x * B + 4, y * B - B, z * B + 4, B, B, B, (f, u, v, _w, h) => {
            if (hidden[f]) return null;
            const r = hash(u + x * 8, v + z * 8 + y * 5, f.charCodeAt(0));
            if (y === 0 && (f === "py" || (f !== "ny" && v >= h - 2 - Math.floor(hash(u + x * 8, z, 3) * 3)))) return pick(TOPS[theme], r);
            if (y === -1 && f === "py" && wet(x, z)) return pick(SAND, r);
            if (rock && r > 0.94) return pick(["#4f8f45", "#5d9d4f"], (r * 7) % 1);
            return pick(rock ? STONE : DIRT, r);
          });
        }
    // small plants near the edge, where there is ground under them
    const bloom = { dev: ["#f7cf55", "#ffffff"], tasks: ["#d2573f", "#e98a4a"], agents: ["#9cc3ff", "#d9b3ff"], swamp: ["#f3a5cf", "#9cc3ff"] }[theme];
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4 + seed, r = 31 + (i % 4) * 1.8, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
      if (![-2, 2].every((o) => [-2, 2].every((q) => solid(Math.floor((x + o) / B), 0, Math.floor((z + q) / B))))) continue;
      const leaf = TOPS[theme][3];
      if (i % 9 === 0) s.box(x, 0, z, 1, 3, 1, plain("#e9e2cf")).box(x, 3, z, 4, 2, 4, (_f, u, v) => (hash(u, v, i) > 0.75 ? "#fff3ea" : "#d2473f"));
      else if (i % 4 === 0) s.box(x, 0, z, 1, 3, 1, plain("#549443")).box(x, 3, z, 2, 2, 2, grain([bloom[i % 2]], 1));
      else s.box(x, 0, z, 1, 2 + (i % 3), 1, plain(leaf)).box(x + 1, 0, z + 1, 1, 1 + (i % 2), 1, plain(leaf));
    }
    return s.mesh();
  }

  function reeds(list: [number, number, number][]) {
    const s = sheet();
    for (const [x, z, h] of list)
      s.box(x, 0, z, 1, h, 1, grain(["#5f9c46", "#6fae52"], x)).box(x, h - 1, z, 2, 5, 2, grain(["#7a4c2a", "#8a5a34"], z)).box(x, h + 4, z, 1, 2, 1, plain("#6fae52"))
        .box(x + 1.5, 0, z + 1, 1, Math.round(h * 0.6), 1, plain("#74b95c")).box(x - 1.5, 0, z - 0.5, 1, Math.round(h * 0.45), 1, plain("#549443"));
    return s.mesh();
  }
  function tree(leaves: string[], tall = 14) {
    return sheet().box(0, 0, 0, 4, tall, 4, grain(["#6d4e33", "#7a593b", "#604429"], 2)).box(0, tall - 4, 0, 16, 7, 16, grain(leaves, 3)).box(0, tall + 3, 0, 10, 5, 10, grain(leaves, 5)).mesh();
  }
  function crystals() {
    const s = sheet(), c = ["#5f8fff", "#7aa4ff", "#93b8ff"];
    ([[0, 0, 4, 13], [4, 2, 3, 8], [-4, 1, 3, 6], [1, 4, 2, 5]] as const).forEach(([x, z, w, h], i) => s.box(x, 0, z, w, h, w, grain(c, i), true));
    return s.mesh();
  }

  /** The Dev island: what the machine is doing. */
  function computer() {
    const CASE = ["#d9d2bf", "#e2dccb", "#cfc8b4"], EDGE = "#b3ab97";
    return sheet()
      .box(0, 0, -3, 26, 6, 17, (f, u, v, w, h) => {
        if (f === "pz" && v >= 2 && v <= 3 && u >= 3 && u <= 11) return v === 3 ? DARK[0] : EDGE;
        if (f === "pz" && u === w - 4 && v === 3) return GREEN;
        return v === 0 && f !== "py" && h === 6 ? EDGE : pick(CASE, hash(u, v, 1));
      })
      .box(0, 6, -3, 12, 2, 10, plain(EDGE))
      .box(0, 8, -4, 24, 19, 15, (f, u, v, w, h) => (f === "pz" && u > 1 && u < w - 2 && v > 1 && v < h - 2 ? DARK[2] : pick(CASE, hash(u, v, 2))))
      .box(0, 11, -4, 18, 13, 15.6, (f, u, v) => {
        if (f !== "pz") return DARK[0];
        const bar = Math.floor((u - 2) / 5), on = (u - 2) % 5 < 3 && u >= 2 && bar < 3 && v >= 2 && v < 2 + [8, 4, 6][bar];
        return on ? GREEN : v % 2 ? SCREEN : "#111a16";
      }, true)
      .box(0, 0, 10, 24, 2, 7, (f, u, v, w, h) => (f === "py" && u > 0 && u < w - 1 && v > 0 && v < h - 1 && u % 2 === 1 && v % 2 === 1 ? "#8f8874" : pick(CASE, hash(u, v, 3))))
      .mesh();
  }
  function container(on: boolean) {
    const side = on ? ["#4a83dd", "#3b6fc4"] : ["#767d86", "#626971"], post = on ? "#2c4f8f" : "#474d55";
    return sheet().box(0, 0, 0, 13, 13, 21, (f, u, v, w, h) => {
      if (u === 0 || u === w - 1 || v === 0 || v === h - 1) return (u < 2 || u >= w - 2) && (v < 2 || v >= h - 2) ? DARK[1] : post;
      if (f === "pz") return u === 6 ? post : u === 4 || u === 8 ? "#aeb6c0" : v === 6 && (u === 3 || u === 9) ? "#d8dde4" : side[0];
      if (!on && hash(u, v, 3) > 0.94) return "#8a6a50"; // rust
      return side[(f === "py" ? v : u) % 3 === 0 ? 1 : 0];
    }).mesh();
  }
  const lamp = () => sheet().box(0, 0, 0, 4, 1, 4, plain(DARK[1])).box(0, 1, 0, 3, 3, 3, plain(GREEN), true).mesh();

  /** Task Land: a board of planks with three columns. */
  function board(columns: number[]) {
    const s = sheet();
    for (const x of [-24, 24]) s.box(x, 0, 0, 4, 48, 4, grain(["#6d4e33", "#7a593b"], x));
    s.box(0, 7, 0.6, 60, 38, 3, (f, u, v, w, h) => (u < 2 || u >= w - 2 || v < 2 || v >= h - 2 ? pick(["#6d4e33", "#7a593b"], hash(u, v, 1)) : v % 6 === 0 ? "#7d5c38" : pick(WOOD, hash(Math.floor(u / 5), v, 2))));
    columns.forEach((x, i) => s.box(x, 10, 2.4, 17, 32, 0.6, (_f, u, v, w, h) => (u === 0 || u === w - 1 || v === 0 || v === h - 1 ? "#5b4229" : pick(["#6b4f33", "#705337"], hash(u, v, i)))).box(x, 38, 2.9, 13, 2, 0.6, plain(["#e8ecf1", AMBER, GREEN][i]), true));
    return s.mesh();
  }
  /** A paper card, pinned. */
  function card(mark: string) {
    return sheet()
      .box(0, 0, 0, 14, 7, 1, (f, u, v, w) => {
        if (f !== "pz") return "#d8cfb4";
        if (v === 5 && u > 0 && u < 6) return mark;
        return (v === 3 && u > 0 && u < w - 2) || (v === 1 && u > 0 && u < w - 5) ? "#9b927a" : "#f2ead2";
      })
      .box(5, 5, 0.8, 1, 1, 1, plain("#d2473f")).mesh();
  }

  /** The agent of code: a robot with a screen for a face. */
  function robot() {
    const root = new Group(), head = new Group(), SHELL = ["#c9d0d8", "#d4dae1", "#bcc4cd"], SUIT = ["#4a83dd", "#5490ea", "#3f76cd"];
    const face = (awake: boolean): Paint => (f, u, v, w, h) => {
      if (f !== "pz") return v === 0 ? "#98a1ab" : pick(SHELL, hash(u, v, 1));
      if (u === 0 || u === w - 1 || v === 0 || v === h - 1) return pick(SHELL, hash(u, v, 2));
      const eye = (u >= 3 && u <= 4) || (u >= w - 5 && u <= w - 4);
      if (eye && (awake ? v >= 5 && v <= 7 : v === 5)) return GREEN;
      return awake && v === 3 && u >= 6 && u <= w - 7 ? GREEN : SCREEN;
    };
    const open = sheet().box(0, 0, 0, 16, 12, 12, face(true)).mesh(), closed = sheet().box(0, 0, 0, 16, 12, 12, face(false)).mesh();
    const ears = sheet().box(-8.8, 4, 0, 2, 5, 5, plain("#98a1ab")).box(8.8, 4, 0, 2, 5, 5, plain("#98a1ab")).box(0, 12, 0, 1, 4, 1, plain("#98a1ab")).box(0, 16, 0, 3, 3, 3, plain(AMBER), true).mesh();
    head.add(open, closed, ears);
    const body = sheet()
      .box(0, 4, 0, 12, 9, 8, (f, u, v, w) => (f === "pz" && v >= 3 && v <= 6 && u >= 3 && u < w - 3 ? (v === 5 && u % 2 ? GREEN : DARK[0]) : pick(SUIT, hash(u, v, 3))))
      .box(-3, 0, 0, 4, 4, 5, grain(DARK, 1)).box(3, 0, 0, 4, 4, 5, grain(DARK, 2)).mesh();
    const arms = [-1, 1].map((s) => {
      const arm = sheet().box(0, -8, 0, 3, 9, 4, (_f, u, v) => pick(v < 3 ? DARK : SUIT, hash(u, v, 5))).mesh();
      root.add(at(arm, s * 7.6, 12, 0));
      return arm;
    });
    root.add(body, at(head, 0, 13, 0));
    return { root, head, open, closed, arms };
  }
  function terminal() {
    return sheet()
      .box(0, 0, 0, 16, 2, 9, grain(DARK, 1)).box(0, 2, 0, 5, 5, 3, grain(DARK, 2))
      .box(0, 6, 0, 38, 28, 3, grain(["#4a515a", "#525a64", "#434a52"], 3))
      .box(0, 8, 0.3, 34, 24, 3, (f, u, v, _w, h) => (f !== "pz" ? DARK[0] : v >= h - 2 ? (u === 1 ? "#d2473f" : u === 3 ? AMBER : u === 5 ? GREEN : "#1c2420") : SCREEN), true).mesh();
  }
  /** A line of the terminal: the prompt and `w` pixels of text, from its left edge. */
  const typed = (w: number, i: number) =>
    sheet().box(1, 0, 0, 2, 2, 0.4, plain(GREEN), true).box(4.5 + w / 2, 0, 0, w, 2, 0.4, (_f, u) => (hash(Math.floor(u / 1), i, 7) > 0.8 && u > 1 ? SCREEN : i % 2 ? "#8b97a5" : "#dfe5ec"), true).mesh();
  /** A usage limit, `k` full. */
  const gauge = (k: number, token: string) => {
    const fill = color(token), full = Math.round(28 * k);
    return sheet().box(0, 0, 0, 32, 5, 5, (f, u, v, w, h) => (f === "pz" && u > 1 && u < w - 2 && v > 0 && v < h - 1 ? SCREEN : pick(["#4a515a", "#525a64"], hash(u, v, 1)))).box(-14 + full / 2, 1, 0.3, full, 3, 5, (f, u) => (f !== "pz" ? DARK[0] : u % 4 === 3 ? SCREEN : fill), true).mesh();
  };

  const smoke = (i: number) => sheet().box(0, -2, 0, 4, 4, 4, grain(["#a7adb5", "#b7bdc5", "#979da6"], i)).mesh();
  const zed = () => sheet().box(0, 4, 0, 5, 1, 1, plain(AZURE), true).box(1, 3, 0, 1, 1, 1, plain(AZURE), true).box(0, 2, 0, 1, 1, 1, plain(AZURE), true).box(-1, 1, 0, 1, 1, 1, plain(AZURE), true).box(0, 0, 0, 5, 1, 1, plain(AZURE), true).mesh();
  const sign = () => sheet().box(0, 5, 0, 3, 9, 3, plain(AMBER), true).box(0, 0, 0, 3, 3, 3, plain(AMBER), true).mesh();

  return { frog, lilyPad, flower, water, island, reeds, tree, crystals, computer, container, lamp, board, card, robot, terminal, typed, gauge, smoke, zed, sign };
}
