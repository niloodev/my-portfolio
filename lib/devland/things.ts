// What stands on the islands of devland.3d, in pixels of texture. The frog is an original design with the Wooglet's wide
// mouth and pink cheeks; no model or texture of any game is used.
import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, Group, Mesh, MeshStandardMaterial, NearestFilter, RepeatWrapping, SRGBColorSpace } from "three";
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
const WATER = ["#3b78cf", "#4484da", "#3b78cf", "#5596e6"], VINE = ["#4f9a45", "#5fae52", "#458a3d"];
const TOPS: Record<Theme, string[]> = {
  dev: ["#7db36a", "#88bf74", "#74a962", "#94ca80"],
  tasks: ["#d0a94e", "#dbb65c", "#c49c43", "#e5c36e"],
  agents: ["#5f9fa8", "#6aabb4", "#55929b", "#7ab9c0"],
  swamp: ["#6fae62", "#7aba6c", "#66a259", "#86c578"],
};

/** Where other things stand on each island, in pixels: x, z and how far the small plants stay. */
const TAKEN: Record<Theme, [number, number, number][]> = {
  dev: [[17, 10, 14], [17, -18, 14], [-22, 19, 14], [-14, -1, 18], [37, 9, 8], [0, 37, 8], [34, -4, 8], [-25, -24, 10], [-1, -29, 7]],
  tasks: [[25, 13, 9], [32, 3, 7], [18, 21, 8], [-14, 27, 11], [-35, 9, 8], [17, 35, 8], [-26, 18, 5], [24, -8, 5], [-24, -8, 5]],
  agents: [[22, 15, 13], [6, 19, 12], [-27, -17, 9], [-15, -22, 10], [-15, 3, 13], [37, 2, 8], [0, -35, 8], [11, -15, 20]],
  swamp: [[-30, -19, 7], [34, 5, 8], [-37, 2, 8], [17, -35, 8], [-8, 36, 10]],
};

/** Blocks of ground that must be there: under what stands near the edge, and where the bridges land. */
const FIRM: Record<Theme, [number, number][]> = {
  dev: [[3, -4], [3, -3], [2, -4], [-4, -3], [-4, -4], [-3, -4], [-4, 2], [-3, 2], [4, 0], [4, 1], [-1, 3], [0, 3]],
  tasks: [[1, 3], [2, 3], [2, 2], [-5, 0], [-5, 1], [-2, 3], [-3, 3], [4, 0]],
  agents: [[3, 2], [3, 1], [-4, -3], [-3, -3], [4, -1], [4, 0], [-1, -4], [0, -4]],
  swamp: [[-4, -3], [-5, -3], [-5, -1], [-5, 0], [1, -4], [2, -4], [4, 0]],
};
/** Blocks taken out so that a bridge has somewhere to start. */
const NOTCH: Record<Theme, [number, number][]> = { dev: [[-1, 4], [0, 4]], tasks: [[1, 4], [2, 4]], agents: [[-1, -5], [0, -5]], swamp: [[1, -5], [2, -5]] };

export function things(atlas: Atlas, color: Palette) {
  const sheet = () => new Sheet(atlas);
  const GREEN = color("green"), AMBER = color("amber"), AZURE = color("azure"), SCREEN = "#0d1411", RED = color("red");

  function frog() {
    const root = new Group(), head = new Group();
    const body = sheet().box(0, 0, 0, 16, 5, 15, (f, u, v, w, h) => {
      if (f === "ny") return pick(BELLY, hash(u, v, 1));
      if (f === "py" && v < 13) return u > 4 && u < 11 && v < 9 ? "#e58ab8" : "#b8506c"; // the tongue, seen when it talks
      if (v < 2 || (f === "pz" && v < 3 && u > 1 && u < w - 2)) return pick(BELLY, hash(u, v, 4));
      return pick(v === 2 && h > 3 ? SHADE : SKIN, hash(u, v, 5));
    }).mesh();
    const skull = sheet().box(0, 0, 0, 16, 4, 14, (f, u, v, w) => {
      if (f === "ny") return "#a8475f";
      if (f === "py") return hash(u, v, 9) > 0.93 ? SHADE[0] : pick(SKIN, hash(u, v, 6));
      // the mouth goes back only half of each side
      if (v === 0 && (f === "pz" || (f === "px" && u < 8) || (f === "nx" && u >= w - 8))) return INK;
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
    // the arm that goes up when it asks for permission takes the place of the one on the ground
    const down = new Group(), hand = new Group(), palm = sheet().box(0, 0, 0, 5, 4, 2, grain(["#93e299", "#88d98f"], 3));
    for (const toe of [-2, 0, 2]) palm.box(toe, 4, 0, 1, 2, 1, plain("#a5eba9"));
    hand.add(limb(3, 9, 3, 27), at(palm.mesh(), 0, 8.5, 0.5));
    at(hand, -9.6, 4, 4).rotation.z = 0.28; // the card opens on the other side
    const sweat = sheet().box(0, 0, 0, 2, 3, 1, plain("#7ab8ff"), true).box(0, 3, 0, 1, 1, 1, plain("#c9e3ff"), true).mesh();
    head.add(at(sweat, 6.4, 4, 14.6));
    const tongue = sheet().box(0, 0, 0.5, 3, 1, 1, plain("#e58ab8")).box(0, -0.2, 1, 4, 1.4, 0.12, plain("#f3a5cf")).mesh();
    root.add(down, hand, at(tongue, 0, 6.4, 6));
    for (const s of [-1, 1]) {
      const parts: [Group, number, number, number, number][] = [
        [limb(3, 5, 3, 21), s * 8, 0.6, 5, 0], [foot(1), s * 9, 0, 7, s * 0.45],
        [limb(4, 5, 8, 23), s * 9, 1, -3, s * 0.2], [foot(2), s * 10.5, 0, 0.5, s * 0.7],
      ];
      for (const [g, x, y, z, turn] of parts) {
        g.rotation.y = turn;
        (s === -1 && z > 4 ? down : root).add(at(g, x, y, z));
      }
    }
    return { root, head, lids, down, hand, tongue, sweat };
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
  const ripple = (seed: number): Paint => (f, u, v) => (f === "py" ? pick(WATER, hash(Math.floor((u + seed) / 3), v + seed, 4)) : null);
  /** A round pond; its stream leaves by the front, `out` pixels from the center. */
  function water(r: number, out: number) {
    const s = sheet();
    for (let z = -r; z < out; z += 2) {
      const half = Math.abs(z + 1) < r ? Math.round(Math.sqrt(r * r - (z + 1) ** 2)) : 0;
      const from = z > 0 ? Math.min(-half, -16) : -half, to = z > 0 ? Math.max(half, 0) : half;
      s.box((from + to) / 2, 0, z + 1, to - from, 0.5, 2, ripple(z));
    }
    return s.mesh(0.8);
  }
  const stream = (w: number, d: number) => sheet().box(0, 0, 0, w, 0.5, d, ripple(7)).mesh(0.8);

  // Falling water: one small picture of streaks that scrolls, on sheets that fade out below
  const FALL = 32, drops = new Uint8Array(FALL * FALL * 4);
  for (let x = 0; x < FALL; x++)
    for (let y = 0; y < FALL; y++) {
      const long = hash(x, Math.floor((y + hash(x, 1) * 20) / 7), 3), n = parseInt((long > 0.86 ? "#e8f4ff" : long > 0.66 ? "#a9cffa" : pick(WATER, hash(x, Math.floor(y / 3), 5))).slice(1), 16);
      drops.set([n >> 16, (n >> 8) & 255, n & 255, 255], (y * FALL + x) * 4);
    }
  const falling = new DataTexture(drops, FALL, FALL);
  falling.colorSpace = SRGBColorSpace;
  falling.wrapS = falling.wrapT = RepeatWrapping;
  falling.magFilter = falling.minFilter = NearestFilter;
  falling.needsUpdate = true;
  /** A waterfall that leaves an edge toward +z: `w` wide, `h` tall, from y = 0 down. */
  function fall(w: number, h: number) {
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], STEP = 4;
    const alpha = (y: number) => 0.9 * Math.min(1, Math.max(0, (h + y) / (h * 0.55)));
    // it bends outward at the lip and then goes straight down
    const out = (y: number) => Math.min(5, 1 + Math.sqrt(-y) * 1.1);
    const quad = (a: number[][], n: number[], x0: number, x1: number, y0: number, y1: number) => {
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        pos.push(...a[i]);
        nor.push(...n);
        uv.push(c[i][0] / FALL, c[i][1] / FALL);
        col.push(1, 1, 1, alpha(c[i][1]));
      }
    };
    for (let y = 0; y > -h; y -= STEP) {
      const lo = y - STEP, a = out(y), z = out(lo), l = -w / 2, q = w / 2;
      quad([[l, lo, z], [q, lo, z], [q, y, a], [l, y, a]], [0, 0.3, 0.95], 0, w, lo, y);
      quad([[l, lo, z - 2], [l, lo, z], [l, y, a], [l, y, a - 2]], [-1, 0, 0], 20, 22, lo, y);
      quad([[q, lo, z], [q, lo, z - 2], [q, y, a - 2], [q, y, a]], [1, 0, 0], 24, 26, lo, y);
    }
    const geo = new BufferGeometry();
    for (const [name, list, size] of [["position", pos, 3], ["normal", nor, 3], ["uv", uv, 2], ["color", col, 4]] as const) geo.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
    const g = new Group();
    g.add(new Mesh(geo, new MeshStandardMaterial({ map: falling, vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, roughness: 0.4 })));
    return g;
  }

  /** A floating island of blocks of 8 pixels, about 80 wide, with its ground at y = 0. */
  function island(theme: Theme) {
    const B = 8, N = 5, seed = theme.length * 3 + theme.charCodeAt(0), pond = theme === "swamp";
    // the stream: blocks taken out of the ground, and the banks that hold it up to the edge
    const side = theme === "dev", among = (list: [number, number][], x: number, z: number) => list.some(([a, b]) => a === x && b === z);
    const wet = (x: number, z: number) => (pond && (Math.hypot(x + 0.5, z + 0.5) < 3.7 || (z >= 0 && z < 5 && (x === -2 || x === -1)))) || (side && z === -1 && x >= 3 && x < 5);
    const bank = (x: number, z: number) => (pond && (Math.hypot(x + 0.5, z + 0.5) < 4.75 || (z >= 3 && z < 5 && x >= -3 && x <= 0))) || (side && x >= 3 && x < 5 && z >= -2 && z <= 0) || among(FIRM[theme], x, z);
    const solid = (x: number, y: number, z: number) => {
      if (y > 0 || y < -6) return false;
      if (among(NOTCH[theme], x, z)) return false;
      if (bank(x, z) && y >= -1) return y === -1 || !wet(x, z);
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
          // vines and roots hang from the edges
          if (y === 0 && !wet(x, z) && !(among(FIRM[theme], x, z) && (Math.abs(x + 0.5) > 4 || z === 3 || z === -4)))
            for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]])
              if (!solid(x + dx, 0, z + dz) && !wet(x + dx, z + dz) && !solid(x + dx, -1, z + dz) && hash(x * 3 + dx, z * 5 + dz, seed) > 0.42)
                for (let n = 0; n < 2; n++) {
                  const long = 5 + Math.floor(hash(x + n, z, seed + dx) * 17), slip = Math.floor(hash(x, z + n, 6) * 6) - 3;
                  s.box(x * B + 4 + (dx ? dx * 4.5 : slip), -2 - long, z * B + 4 + (dz ? dz * 4.5 : slip), 1, long, 1, grain(theme === "tasks" ? ["#b5762f", "#c98a3a"] : theme === "agents" ? ["#4b8b95", "#5fa5af"] : VINE, n));
                }
          if (rock && !solid(x, y - 1, z) && hash(x, z, y) > 0.72) s.box(x * B + 4, y * B - B - 5, z * B + 4, 4, 5, 4, theme === "agents" ? grain(["#5f8fff", "#7aa4ff"], x) : grain(STONE, x), theme === "agents");
        }
    // small plants near the edge, where there is ground under them and nothing else stands
    const plants = sheet();
    const bloom = { dev: ["#f7cf55", "#ffffff"], tasks: ["#d2573f", "#e98a4a"], agents: ["#9cc3ff", "#d9b3ff"], swamp: ["#f3a5cf", "#9cc3ff"] }[theme];
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4 + seed, r = 31 + (i % 4) * 1.8, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
      if (![-2, 2].every((o) => [-2, 2].every((q) => solid(Math.floor((x + o) / B), 0, Math.floor((z + q) / B))))) continue;
      if (TAKEN[theme].some(([tx, tz, far]) => Math.hypot(x - tx, z - tz) < far)) continue;
      const leaf = TOPS[theme][3];
      if (i % 9 === 0) plants.box(x, 0, z, 1, 3, 1, plain("#e9e2cf")).box(x, 3, z, 4, 2, 4, (_f, u, v) => (hash(u, v, i) > 0.75 ? "#fff3ea" : "#d2473f"));
      else if (i % 4 === 0) plants.box(x, 0, z, 1, 3, 1, plain("#549443")).box(x, 3, z, 2, 2, 2, grain([bloom[i % 2]], 1));
      else plants.box(x, 0, z, 1, 2 + (i % 3), 1, plain(leaf)).box(x + 1, 0, z + 1, 1, 1 + (i % 2), 1, plain(leaf));
    }
    return new Group().add(s.mesh(), plants.mesh());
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
  /** A tree that weeps over the pond. */
  function willow() {
    const s = sheet().box(0, 0, 0, 5, 20, 5, grain(["#5b4a35", "#67543c", "#50412e"], 2)).box(3, 0, 1, 4, 3, 3, grain(["#5b4a35", "#67543c"], 3));
    s.box(0, 18, 0, 22, 6, 18, grain(["#4c9147", "#579e50", "#438540"], 3)).box(1, 24, 0, 14, 5, 12, grain(["#579e50", "#65ad5c"], 5));
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, x = Math.max(-10.5, Math.min(10.5, Math.sin(a) * 15)), z = Math.max(-8.5, Math.min(8.5, Math.cos(a) * 13)), long = 4 + Math.floor(hash(i, 2) * 9);
      s.box(Math.round(x), 19 - long, Math.round(z), 2, long, 2, grain(["#65ad5c", "#579e50", "#74bb69"], i));
    }
    return s.mesh();
  }
  /** A piece of ground that floats by itself. */
  function rock(theme: Theme, i: number) {
    const w = 8 + (i % 3) * 4;
    return sheet().box(0, 0, 0, w, 3, w - 2, grain(TOPS[theme], i)).box(0, -5, 0, w, 5, w - 2, grain(DIRT, i)).box(1, -10, 0, w - 4, 5, w - 5, grain(STONE, i)).box(0, -13, 0, w - 7, 3, w - 7, grain(STONE, i + 1)).box(-w / 4, 3, 1, 1, 3, 1, plain(TOPS[theme][3])).mesh();
  }
  function lantern() {
    return sheet().box(0, 0, 0, 3, 2, 3, grain(STONE, 1)).box(0, 2, 0, 2, 15, 2, grain(WOOD, 2)).box(-2.5, 15, 0, 5, 2, 2, grain(WOOD, 3)).box(-4, 13.5, 0, 1, 2, 1, plain(DARK[0])).box(-4, 8.5, 0, 4, 4, 4, (f, u, v) => (f === "py" || f === "ny" || u === 0 || u === 3 ? DARK[0] : v % 3 ? "#ffd56b" : AMBER), true).box(-4, 12.5, 0, 5, 1, 5, plain(DARK[1])).mesh();
  }
  const fish = () => sheet().box(0, 0, 0, 3, 2, 6, grain(["#f08a3c", "#f59b52", "#ffffff"], 2)).box(0, 0, -4, 1, 2, 2, plain("#f5b27a")).mesh();
  function mug() {
    const s = sheet().box(0, 0, 0, 7, 8, 7, (f, _u, v) => (f === "py" ? "#4a2f1d" : v === 3 || v === 4 ? "#59b866" : pick(["#eef0f2", "#e2e5e9"], hash(v, _u, 1))));
    for (const [x, z, w, d] of [[0, 3, 7, 1], [0, -3, 7, 1], [3, 0, 1, 5], [-3, 0, 1, 5]]) s.box(x, 8, z, w, 1, d, plain("#eef0f2"));
    return s.box(5, 2, 0, 3, 1, 2, plain("#e2e5e9")).box(5, 5, 0, 3, 1, 2, plain("#e2e5e9")).box(6, 3, 0, 1, 2, 2, plain("#e2e5e9")).mesh();
  }
  /** From the computer to the containers, along the ground. */
  function cable(on: boolean) {
    const s = sheet();
    for (const [x, z, w, d] of [[1.5, -6, 6, 1], [4, -4.5, 1, 24], [5.2, -16, 1.6, 1], [6, 7, 3, 1]]) s.box(x, 0, z, w, 0.8, d, (f, u, v) => (f === "py" && (u + v) % 6 === 2 ? (on ? GREEN : "#565e68") : DARK[0]));
    return s.mesh();
  }
  function antenna() {
    const s = sheet().box(0, 0, 0, 7, 2, 7, grain(STONE, 1)).box(0, 2, 0, 2, 30, 2, (_f, _u, v) => (Math.floor(v / 5) % 2 ? "#d2574a" : "#e8ebee"));
    return s.box(0, 14, 0, 9, 1, 1, plain("#aeb6c0")).box(0, 20, 0, 7, 1, 1, plain("#aeb6c0")).box(0, 26, 0, 5, 1, 1, plain("#aeb6c0")).box(0, 32, 0, 3, 3, 3, plain("#ff6a5c"), true).mesh();
  }
  function pumpkin(i: number) {
    const w = 6 + (i % 3) * 2;
    return sheet().box(0, 0, 0, w, w - 2, w, (f, u, v) => (f === "py" ? pick(["#d8782c", "#e2883a"], hash(u, v, i)) : u % 3 === 0 ? "#c4661f" : pick(["#e58a35", "#dd7e2b"], hash(u, v, i)))).box(0, w - 2, 0, 2, 2, 2, plain("#5c7a36")).box(2, w - 2, 1, 3, 1, 2, plain("#6f9142")).mesh();
  }
  const hay = () => sheet().box(0, 0, 0, 14, 9, 9, (f, u, v) => (f !== "px" && f !== "nx" && (u === 3 || u === 10) ? "#b0482f" : pick(["#e3bd55", "#d6ae47", "#edca68"], hash(u, Math.floor(v / 2), 2)))).mesh();
  /** A pencil as big as the board asks for. */
  const pencil = () =>
    sheet().box(-13, 0, 0, 4, 4, 4, grain(["#e58ab8", "#dc7dad"], 1)).box(-10, 0, 0, 2, 4, 4, plain("#aeb6c0")).box(1, 0, 0, 20, 4, 4, (_f, _u, v) => (v === 1 || v === 2 ? "#4fae5c" : "#449a50")).box(12.5, 0.5, 0, 3, 3, 3, plain("#ecd0a0")).box(14.5, 1, 0, 1, 2, 2, plain("#ecd0a0")).box(15.5, 1.5, 0, 1, 1, 1, plain(INK)).mesh();
  /** Where the stream is born. */
  const spring = () => sheet().box(-2, 0, 0.5, 4, 6, 8, grain(STONE, 1)).box(-1.5, 0, -5, 3, 4, 3, grain(STONE, 2)).box(-2, 6, 1, 3, 2, 4, grain(STONE, 3)).box(-1, 0, 6, 2, 2, 3, grain(STONE, 4)).box(0.5, -2.2, 0.5, 1, 6, 4, (_f, u, v) => pick(["#a9cffa", "#5596e6", "#e8f4ff"], hash(u, v, 2))).mesh();
  /** The keyboard of the robot, on a stand. */
  const keys = () => sheet().box(0, 0, 6.5, 2, 4, 2, grain(DARK, 1)).box(0, 4, 7.5, 14, 1, 4, (f, u, v, w, h) => (f === "py" && u > 0 && u < w - 1 && v > 0 && v < h - 1 && u % 2 ? "#9aa4b2" : pick(DARK, hash(u, v, 2)))).mesh();
  /** A rack of machines with its lights. */
  function rack() {
    return sheet().box(0, 0, 0, 11, 25, 10, (f, u, v, w, h) => {
      if (f !== "pz" || u === 0 || u === w - 1 || v < 2 || v > h - 2) return pick(["#4a515a", "#525a64", "#434a52"], hash(u, v, 1));
      return (v - 2) % 5 === 4 ? "#434a52" : DARK[0];
    }).box(0, 0, 0.4, 7, 25, 10, (f, u, v) => (f === "pz" && v > 2 && v < 23 && (v - 2) % 5 === 2 ? (hash(u, v, 8) > 0.55 ? GREEN : hash(u, v, 9) > 0.6 ? AMBER : "#2b332f") : f === "pz" && v > 1 && v < 24 ? DARK[0] : null), true).mesh();
  }
  /** Where the robot stands and charges. */
  const dock = () => sheet().box(0, 0, 0, 20, 1, 16, (f, u, v, w, h) => (f === "py" && (u === 1 || u === w - 2 || v === 1 || v === h - 2) && u > 0 && v > 0 && u < w - 1 && v < h - 1 ? AZURE : pick(DARK, hash(u, v, 4)))).mesh();
  function crystals() {
    const s = sheet(), c = ["#5f8fff", "#7aa4ff", "#93b8ff"];
    ([[0, 0, 4, 13], [4, 2, 3, 8], [-4, 1, 3, 6], [1, 4, 2, 5]] as const).forEach(([x, z, w, h], i) => s.box(x, 0, z, w, h, w, grain(c, i), true));
    return s.mesh();
  }

  /** The Dev island: what the machine is doing. */
  function computer() {
    const CASE = ["#d9d2bf", "#e2dccb", "#cfc8b4"], EDGE = "#b3ab97";
    const root = sheet()
      .box(0, 0, -3, 26, 6, 17, (f, u, v, w, h) => {
        if (f === "pz" && v >= 2 && v <= 3 && u >= 3 && u <= 11) return v === 3 ? DARK[0] : EDGE;
        if (f === "pz" && u === w - 4 && v === 3) return GREEN;
        return v === 0 && f !== "py" && h === 6 ? EDGE : pick(CASE, hash(u, v, 1));
      })
      .box(0, 6, -3, 12, 2, 10, plain(EDGE))
      .box(0, 8, -4, 24, 19, 15, (f, u, v, w, h) => (f === "nz" && u > 4 && u < w - 5 && v > 5 && v < 14 && v % 2 ? DARK[1] : f === "pz" && u > 1 && u < w - 2 && v > 1 && v < h - 2 ? DARK[2] : pick(CASE, hash(u, v, 2))))
      .box(0, 11, -3.7, 18, 13, 15, (f, u, v) => {
        if (f !== "pz") return f === "nz" ? null : DARK[0];
        return v % 2 ? SCREEN : "#111a16";
      }, true)
      .box(0, 0, 10, 24, 2, 7, (f, u, v, w, h) => (f === "py" && u > 0 && u < w - 1 && v > 0 && v < h - 1 && u % 2 === 1 && v % 2 === 1 ? "#8f8874" : pick(CASE, hash(u, v, 3))))
      .mesh();
    // how it feels, and under it how full the memory and the disk are
    const faces = [["#...........#", ".##.......##.", "...#.....#...", ".##.......##.", "#...........#", ".............", "...##.##.##..", "..#..#..#..#."],
      [".............", "..##.....##..", "..##.....##..", "..##.....##..", ".............", ".............", "...#######...", "............."],
      [".............", "..##.....##..", ".#..#...#..#.", ".............", "..#.......#..", "...#.....#...", "....#####....", "............."]].map((rows, i) =>
      at(drawn(rows, [RED, AMBER, GREEN][i]), 0, 15.5, 4));
    const fills = [13.2, 11.6].map((y) => {
      const track = sheet().box(0, 0, 0, 15, 1.1, 0.2, plain("#2a3039"), true).mesh(), fill = sheet().box(7.5, 0, 0, 15, 1.1, 0.3, plain("#ffffff"), true).mesh();
      root.add(at(track, 0, y, 3.9), at(fill, -7.5, y, 4));
      return fill;
    });
    root.add(...faces);
    return { root, faces, fills };
  }
  /** A flat picture made of its pixels, one string per row. */
  function drawn(rows: string[], ink: string, deep = 0.2) {
    const s = sheet();
    rows.forEach((row, y) => [...row].forEach((c, x) => c === "#" && s.box(x + 0.5 - row.length / 2, rows.length - 1 - y, 0, 1, 1, deep, plain(ink), true)));
    return s.mesh();
  }
  const heart = () => drawn([".#.#.", "#####", "#####", ".###.", "..#.."], color("magenta"), 1);
  /** A box of things that can be made again: the cache. */
  const crate = (i: number) =>
    sheet().box(0, 0, 0, 7, 7, 7, (f, u, v) => (f !== "ny" && (f === "py" || v > 3) && u === 3 ? "#e9dcae" : f === "pz" && v === 1 && u > 3 && u < 6 ? "#6d4e33" : u === 0 || u === 6 || v === 0 || v === 6 ? "#9a7146" : pick(["#c39a64", "#cba36d", "#b98f5a"], hash(u, v, i)))).mesh();
  /** A session in its own small window: stopped, waiting for an answer, or put away to be resumed. */
  function session(kind: "idle" | "waiting" | "kept") {
    const mark = kind === "idle" ? ["#.#", "#.#", "#.#", "#.#"] : kind === "waiting" ? ["###", "..#", ".#.", "...", ".#."] : ["#..", "##.", "###", "##.", "#.."];
    const ink = kind === "waiting" ? AMBER : "#8791a1"; // green would look like it is running
    const g = sheet().box(0, 0, 0, 17, 13, 2, (f, u, v, w, h) => {
      if (f !== "pz") return pick(["#4a515a", "#525a64"], hash(u, v, 1));
      if (v >= h - 2) return u === 1 ? RED : u === 3 ? AMBER : u === 5 ? GREEN : "#3a414d";
      if (u === 0 || u === w - 1 || v === 0) return "#525a64";
      return SCREEN;
    }, false).mesh();
    g.add(at(drawn(mark, ink), 0, 3, 1.1));
    return g;
  }
  const mosquito = () => sheet().box(0, 0, 0, 2, 2, 4, grain(["#4a4038", "#5b4f45"], 1)).box(0, 0.5, 2.5, 1.6, 1.6, 1.4, plain("#d2473f")).box(0, 0.4, 4, 0.4, 0.4, 2, plain("#2d2620")).box(-2, 2, 0, 3, 0.3, 2, plain("#e8f4ff"), true).box(2, 2, 0, 3, 0.3, 2, plain("#e8f4ff"), true).mesh();
  const duck = () =>
    sheet().box(0, 0, 0, 6, 4, 8, grain(["#f7cf55", "#ffdd6e", "#f2c744"], 1)).box(0, 3, -4, 4, 2, 2, plain("#f2c744")).box(0, 4, 2, 4, 4, 4, (f, u, v, w) => ((f === "px" && u === 1 && v === 2) || (f === "nx" && u === w - 2 && v === 2) ? INK : pick(["#f7cf55", "#ffdd6e"], hash(u, v, 2)))).box(0, 4.6, 4.8, 3, 1, 2, plain("#ee8a3c")).mesh();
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
      root.add(at(arm, s * 7.6, 11, 0));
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

  return { frog, lilyPad, flower, water, stream, fall, falling, willow, rock, lantern, fish, mug, cable, antenna, pumpkin, hay, pencil, rack, dock, spring, keys, island, reeds, tree, crystals, computer, container, lamp, board, card, robot, terminal, typed, gauge, smoke, zed, heart, crate, session, mosquito, duck };
}
