// Finds what goes through what in devland.3d. Every shape is made of boxes, so the page records them as they are built and
// compares them as solids, at several moments of the scene. Lengths are in pixels of texture.
import { type Group, InstancedMesh, Matrix4, type Object3D, Scene, Vector3 } from "three";
import { Sheet } from "../../lib/devland/blocks";
import { createDevland } from "../../lib/devland/scene";
import { START } from "../../lib/devland/story";

type Box = { c: Vector3; axes: Vector3[]; half: number[]; far: number };
type Shape = { name: string; g: Group; list: number[][] };
const shapes: Shape[] = [], lists = new WeakMap<Sheet, number[][]>(), counts = new Map<string, number>();
const { box, mesh } = Sheet.prototype;
Sheet.prototype.box = function (this: Sheet, ...a: Parameters<typeof box>) {
  const list = lists.get(this) ?? [];
  lists.set(this, list);
  list.push([a[0], a[1], a[2], a[3], a[4], a[5]]);
  return box.apply(this, a);
};
Sheet.prototype.mesh = function (this: Sheet, ...a: Parameters<typeof mesh>) {
  const g = mesh.apply(this, a);
  const maker = (new Error().stack ?? "").split("\n").map((l) => /at (?:Object\.)?(\w+) /.exec(l)?.[1] ?? "").find((n) => n && n !== "Error" && n !== "mesh") ?? "?";
  const n = (counts.get(maker) ?? 0) + 1;
  counts.set(maker, n);
  shapes.push({ name: `${maker}#${n}`, g, list: lists.get(this) ?? [] });
  return g;
};

let bridges: InstancedMesh | null = null;
const { add } = Scene.prototype;
Scene.prototype.add = function (this: Scene, ...o: Object3D[]) {
  for (const x of o) if (x instanceof InstancedMesh && x.castShadow) bridges = x;
  return add.apply(this, o);
};
const PIXEL = 0.3;
const solids = (s: Shape): Box[] => {
  s.g.updateWorldMatrix(true, false);
  const m = s.g.matrixWorld as Matrix4, x = new Vector3(), y = new Vector3(), z = new Vector3();
  m.extractBasis(x, y, z);
  const size = [x.length(), y.length(), z.length()], axes = [x.normalize(), y.normalize(), z.normalize()];
  return s.list.map(([cx, by, cz, w, h, d]) => {
    const half = [(w / 2) * size[0], (h / 2) * size[1], (d / 2) * size[2]];
    return { c: new Vector3(cx, by + h / 2, cz).applyMatrix4(m), axes, half, far: Math.hypot(...half) };
  });
};
/** How deep two boxes are inside each other, or 0. */
const depth = (a: Box, b: Box) => {
  const gap = b.c.clone().sub(a.c);
  if (gap.length() > a.far + b.far) return 0;
  let least = Infinity;
  const crossed = a.axes.flatMap((p) => b.axes.map((q) => p.clone().cross(q))).filter((v) => v.lengthSq() > 1e-4).map((v) => v.normalize());
  for (const n of [...a.axes, ...b.axes, ...crossed]) {
    const reach = (o: Box) => o.axes.reduce((sum, v, i) => sum + Math.abs(v.dot(n)) * o.half[i], 0);
    const over = reach(a) + reach(b) - Math.abs(gap.dot(n));
    if (over <= 0) return 0;
    least = Math.min(least, over);
  }
  return least / PIXEL;
};
/** A ball around all the boxes of a shape: two that are apart need no further look. */
const ball = (boxes: Box[]) => {
  const c = boxes.reduce((sum, o) => sum.add(o.c), new Vector3()).divideScalar(boxes.length || 1);
  return { c, r: Math.max(0, ...boxes.map((o) => o.c.distanceTo(c) + o.far)) };
};
const planks = (many: InstancedMesh) =>
  Array.from({ length: many.count }, (_, i) => {
    const m = new Matrix4(), x = new Vector3(), y = new Vector3(), z = new Vector3();
    many.getMatrixAt(i, m);
    m.extractBasis(x, y, z);
    const half = [x.length() / 2, y.length() / 2, z.length() / 2];
    return { c: new Vector3().setFromMatrixPosition(m), axes: [x.normalize(), y.normalize(), z.normalize()], half, far: Math.hypot(...half) };
  }).filter((o) => o.half[2] > 0);
const shown = (o: Object3D | null): boolean => !o || (o.visible && shown(o.parent));
const top = (o: Object3D): Object3D => (!o.parent?.parent || o.parent.userData.id ? o : top(o.parent));

// Nothing has to be painted, only placed
const gl = WebGL2RenderingContext.prototype;
gl.drawArrays = gl.drawElements = gl.drawArraysInstanced = gl.drawElementsInstanced = gl.uniformMatrix4fv = () => {};
// The clock is ours: every frame is 1/30 s, however slow the drawing is
let clock = 1000, queue: FrameRequestCallback[] = [];
performance.now = () => clock;
window.requestAnimationFrame = (f) => queue.push(f);
window.cancelAnimationFrame = () => void (queue = []);
const real = window.setTimeout.bind(window);
window.setTimeout = ((f: () => void) => real(f, 0)) as typeof window.setTimeout; // the slow frames, when nothing moves
const beat = async () => {
  clock += 1000 / 30;
  const now = queue;
  queue = [];
  now.forEach((f) => f(clock));
  await new Promise((r) => real(r, 0));
};
/** Frames until something ends. */
const during = async (what: Promise<unknown>, each: () => void) => {
  let ended = false;
  void what.then(() => (ended = true));
  for (let n = 0; !ended && n < 900; n++) {
    await beat();
    if (n % 2) each();
  }
  if (!ended) throw new Error("it never ends");
};

const canvas = document.querySelector("canvas")!, css = getComputedStyle(document.documentElement);
const scene = createDevland(canvas, { palette: (t) => css.getPropertyValue("--frog-" + t).trim(), still: false, onPick: () => {} });
scene.play(true);
const MOVERS = /^(frog|crate|container|session|mosquito|card|drawn)/;

async function report() {
  const worst = new Map<string, { px: number; at: number[]; when: string }>(), floating = new Map<string, number>();
  const look = (when: string, moving = false) => {
    const now = shapes.filter((s) => shown(s.g)).map((s) => ({ ...s, top: top(s.g), boxes: solids(s) }));
    if (bridges) now.push({ name: "bridges", g: bridges as unknown as Group, list: [], top: bridges, boxes: planks(bridges) });
    const balls = now.map((s) => ball(s.boxes));
    for (let i = 0; i < now.length; i++)
      for (let j = i + 1; j < now.length; j++) {
        const a = now[i], b = now[j];
        if (a.top === b.top) continue; // parts of one thing
        if (moving && !MOVERS.test(a.name) && !MOVERS.test(b.name)) continue;
        if (balls[i].c.distanceTo(balls[j].c) > balls[i].r + balls[j].r) continue;
        for (const p of a.boxes)
          for (const q of b.boxes) {
            const px = depth(p, q), key = `${a.name} x ${b.name}`;
            if (px > 0.35 && px > (worst.get(key)?.px ?? 0)) worst.set(key, { px: Math.round(px * 10) / 10, at: p.c.clone().lerp(q.c, 0.5).toArray().map((v) => Math.round(v * 10) / 10), when });
          }
      }
    if (moving) return;
    // what stands on an island must have something solid right under its lowest box
    const all = now.flatMap((s) => s.boxes.map((b) => ({ b, top: s.top, name: s.name })));
    for (const s of now) {
      if (/^(island|bridges|rock|fish|smoke|zed|card|typed|session|mosquito|drawn|heart|duck)/.test(s.name)) continue; // these float, or hang
      const own = now.filter((o) => o.top === s.top).flatMap((o) => o.boxes), low = Math.min(...own.map((b) => b.c.y - b.half[1]));
      const foot = own.filter((b) => b.c.y - b.half[1] < low + 0.1);
      // the four corners of every foot: how many have something under them
      const corners = foot.flatMap((f) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([u, v]) => f.c.clone().addScaledVector(f.axes[0], u * f.half[0] * 0.9).addScaledVector(f.axes[2], v * f.half[2] * 0.9).setY(low - 0.1)));
      const held = corners.filter((c) => all.some((o) => o.top !== s.top && o.b.axes.every((n, i) => Math.abs(c.clone().sub(o.b.c).dot(n)) <= o.b.half[i] + 0.06))).length / corners.length;
      if (held < 0.9) floating.set(s.name, Math.min(floating.get(s.name) ?? 100, Math.round(held * 100)));
    }
  };
  const steps: [string, () => unknown][] = [
    ["start", () => scene.set(START)],
    ["dev", () => scene.go("ram")],
    ["agents", () => scene.go("sessions")],
    ["tasks", () => scene.go("tasks")],
    ["end", async () => (scene.set({ wsl: false, containers: false, cache: false, idle: false, noted: true }), await scene.go("home"))],
  ];
  for (const [when, go] of steps) {
    await during(Promise.resolve(go()), () => look(`> ${when}`, true));
    scene.freeze(when === "dev"); // with its hand up
    for (let n = 0; n < 54; n++) {
      await beat();
      if (n % 18 === 17) look(when);
    }
    scene.freeze(false);
  }
  // and what each yes sets in motion
  const acts: [string, () => Promise<unknown>][] = [
    ["stop", () => scene.act("stop")], ["eat", async () => { while (await scene.eat()); }], ["close", () => scene.act("close")],
    ["note", () => scene.act("note")], ["bug", () => scene.snap()],
  ];
  scene.set(START);
  for (const [when, go] of acts) {
    if (when === "stop" || when === "close") await during(scene.go(when === "stop" ? "ram" : "sessions"), () => look(`> ${when}`, true));
    await during(go(), () => look(when, true));
  }
  return { through: [...worst].map(([what, v]) => ({ what, ...v })).sort((a, b) => b.px - a.px), floating: Object.fromEntries(floating) };
}
Object.assign(window, { report, shapes });
document.body.dataset.ready = "";
