// devland.3d: the four islands of frog-devland as a small world of blocks where one story happens. Loaded only when the
// visitor turns it on (this file and three.js are never in the first bundle). There are no model files: blocks.ts paints
// the boxes and things.ts builds the shapes. Drawn only while the scene is on screen.
import {
  BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, type MeshStandardMaterial,
  NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from "three";
import { Atlas } from "./blocks";
import { nature } from "./nature";
import { type Palette, things } from "./things";

export const ISLANDS = ["dev", "tasks", "agents", "swamp"] as const;
export type IslandId = (typeof ISLANDS)[number];
export type { Palette };
/** Points that the page may label, in CSS pixels of the canvas. */
export type Spot = IslandId | "api" | "frog" | "card" | "robot";
export type Spots = Record<Spot, { x: number; y: number }>;

const PIXEL = 0.3; // the size of one pixel of texture in the scene
const IDLE_FPS = 24;
const FAR = 92, NEAR = 46;
const PLACES: Record<IslandId, [number, number, number]> = { dev: [-14.5, 1.5, -11], tasks: [14.5, 4, -11], agents: [-14.5, -2, 14], swamp: [14.5, 0, 14] };
const COLUMNS = [-5.7, 0, 5.7];

export type Devland = {
  /** Gets closer to an island, or back to all of them. */
  focus: (id: IslandId | null) => void;
  /** Turns the scene, in radians. */
  turn: (by: number) => void;
  /** Whether the scene may draw at all (its screen is on and the tab is visible). */
  play: (on: boolean) => void;
  /** Back to the start of the story: the api is down, the agent of code sleeps. A sequence in progress stops for good. */
  reset: () => void;
  wait: (seconds: number) => Promise<void>;
  /** Puts the story at a point, without its animations. */
  jump: (to: { card: "none" | "new" | "done"; api: boolean; awake: boolean }) => void;
  /** A message goes from one island to another as a stream of cubes: it reads, or it writes. */
  fly: (from: IslandId, to: IslandId, tone: "read" | "write") => Promise<void>;
  /** Cubes go up around the api container: the agent looks at it. */
  scan: () => Promise<void>;
  /** The frog's mouth moves while its bubble is written. */
  talk: (on: boolean) => void;
  /** The Wooglet waits for an answer, with a sign over its head. */
  ask: (on: boolean) => void;
  /** A hop for yes, a shrug for no, a nod for a question it heard. */
  react: (how: "yes" | "no" | "heard") => Promise<void>;
  landCard: () => Promise<void>;
  startApi: () => Promise<void>;
  /** The agent of code wakes up and its terminal fills. */
  wake: () => Promise<void>;
  /** The card goes to the last column. */
  finishCard: () => Promise<void>;
  dispose: () => void;
};
type Options = {
  palette: Palette;
  /** No motion: every change is immediate. */
  still: boolean;
  onPick: (id: IslandId) => void;
  onFrame?: (spots: Spots) => void;
};

const smooth = (k: number) => k * k * (3 - 2 * k);
const back = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** Throws when the browser has no WebGL. */
export function createDevland(canvas: HTMLCanvasElement, { palette, still, onPick, onFrame }: Options): Devland {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.2;
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 4, 400);
  const sun = new DirectionalLight("#fff0da", 3.4);
  sun.position.set(34, 60, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(window.matchMedia("(pointer: coarse)").matches ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 10, far: 150 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.12;
  const rim = new DirectionalLight("#6f9bff", 1.2);
  rim.position.set(-40, 16, -36);
  scene.add(sun, rim, new HemisphereLight("#dbe8ff", "#8a8078", 1.7));

  const atlas = new Atlas(), make = things(atlas, palette);
  const islands = Object.fromEntries(
    ISLANDS.map((id) => {
      const g = new Group(), ground = make.island(id);
      ground.scale.setScalar(PIXEL);
      g.add(ground);
      g.position.set(...PLACES[id]);
      g.userData.id = id;
      scene.add(g);
      return [id, g];
    }),
  ) as Record<IslandId, Group>;
  /** Puts something on an island. */
  const put = (id: IslandId, o: Group, x: number, y: number, z: number, turn = 0) => {
    const g = new Group();
    o.scale.setScalar(PIXEL);
    g.add(o);
    g.position.set(x, y, z);
    g.rotation.y = turn;
    islands[id].add(g);
    return g;
  };

  // Dev: the computer and the containers; the api one is alone in front
  put("dev", make.computer(), -4.2, 0, -0.4, 0.25);
  put("dev", make.container(true), 5, 0, -5.4, Math.PI / 2);
  put("dev", make.container(true), 5.1, 3.9, -5.4, Math.PI / 2 + 0.06);
  put("dev", make.tree(["#4f8f4a", "#5a9d54", "#457f41"]), -7.4, 0, -7.2);
  put("dev", make.antenna(), -0.4, 0, -8.6);
  put("dev", make.cable(), 0, 0, 0);
  put("dev", make.mug(), -6.6, 0, 5.8, -0.6);
  put("dev", make.spring(), 24 * PIXEL, 0, -4 * PIXEL);
  put("dev", make.stream(18, 8), 32.5 * PIXEL, -0.8, -4 * PIXEL);
  put("dev", make.fall(8, 60), 41 * PIXEL, -0.65, -4 * PIXEL, Math.PI / 2);
  const api = put("dev", make.container(true), 5, 0, 3, 0.5);
  const apiOn = api.children[0], apiOff = make.container(false), lamp = make.lamp();
  apiOff.scale.setScalar(PIXEL);
  lamp.scale.setScalar(PIXEL);
  lamp.position.y = 13 * PIXEL;
  api.add(apiOff, lamp);
  const LEAN = 0.18; // it stands on an edge while it is off
  const smoke = Array.from({ length: 6 }, (_, i) => put("dev", make.smoke(i), 5, 5, 3));

  // Task Land: the board, and the card of the story
  put("tasks", make.board(COLUMNS.map((x) => x / PIXEL)), 0, 0, -2.4);
  put("tasks", make.tree(["#d9803a", "#e6934a", "#c9702f", "#efa65a"], 12), -7.8, 0, 5.4);
  ([[7.5, 4, 2, 0.3], [9.7, 0.9, 0, 1], [5.4, 6.4, 1, 0.7]] as const).forEach(([x, z, i, turn]) => put("tasks", make.pumpkin(i), x, 0, z, turn));
  put("tasks", make.hay(), -2.7, 0, 8.3, 0.35);
  put("tasks", make.pencil(), 1.8, 0, 2.9, 0.2);
  const row = (n: number) => 8.7 - n * 2.55, FRONT = -1.4;
  put("tasks", make.card(palette("azure")), COLUMNS[0], row(0), FRONT);
  put("tasks", make.card(palette("magenta")), COLUMNS[0], row(1), FRONT);
  put("tasks", make.card(palette("azure")), COLUMNS[1], row(0), FRONT);
  put("tasks", make.card(palette("magenta")), COLUMNS[2], row(0), FRONT);
  const fresh = put("tasks", make.card(palette("amber")), COLUMNS[0], row(2), FRONT);

  // Agent Land: the agent of code, its terminal and the usage limits
  const bot = make.robot();
  const FLOOR = PIXEL; // the robot stands on its dock
  const robot = put("agents", bot.root, -4.6, FLOOR, 1, 0.4);
  put("agents", make.dock(), -4.6, 0, 1, 0.4);
  put("agents", make.keys(), -4.6, FLOOR, 1, 0.4);
  put("agents", make.rack(), -4.4, 0, -6.6, 0.15);
  put("agents", make.terminal(), 3.2, 0, -4.4, -0.12);
  const typed = [24, 16, 21, 11, 18, 8].map((w, i) => {
    const g = put("agents", make.typed(w, i), 0, 0, 0, -0.12);
    // on the glass of the terminal, from its left edge
    g.position.copy(new Vector3(-15.5 * PIXEL, (26.5 - i * 3.4) * PIXEL, 1.95 * PIXEL).applyAxisAngle(new Vector3(0, 1, 0), -0.12)).add(new Vector3(3.2, 0, -4.4));
    return g;
  });
  put("agents", make.gauge(0.55, "green"), 4, 0, 3.4, -0.12);
  put("agents", make.gauge(0.8, "amber"), 4, 0, 5.8, -0.12);
  put("agents", make.crystals(), -8.2, 0, -5.2);
  const zzz = [0, 1, 2].map(() => put("agents", make.zed(), 0, 0, 0, 0.4));

  // Swamp Land: the pond, the lily pad that is a stage, and the frog that stands for the Wooglet
  put("swamp", make.water(30, 41), 0, -0.8, 0);
  put("swamp", make.fall(16, 72), -8 * PIXEL, -0.65, 41 * PIXEL);
  put("swamp", make.willow(), -9, 0, -5.7, 0.2);
  put("swamp", make.lantern(), 10.2, 0, 1.4, -0.5);
  const pad = put("swamp", make.lilyPad(17), 0, -0.7, 0.4);
  const bloom = make.flower();
  bloom.scale.setScalar(PIXEL * 0.75);
  bloom.position.set(-4, 0.3, 3.2);
  pad.add(bloom);
  put("swamp", make.lilyPad(3), 6.2, -0.72, 6.2);
  put("swamp", make.reeds([[-22, 15, 13], [-19, 21, 16], [17, -22, 22], [21, -18, 18], [23, -12, 13]]), 0, -2.4, 0);
  const toad = make.frog();
  const FROG_Y = -0.35;
  const frog = put("swamp", toad.root, 0, FROG_Y, 0.2);
  for (const g of [pad, frog]) g.scale.setScalar(1.25);
  const sign = put("swamp", make.sign(), 6.2, 1.2, 6.2);

  const around = nature(make, put, islands, PIXEL);
  scene.add(...around.meshes);

  // Messages between the islands: a stream of small cubes, and a burst of them where something changes
  type Bit = { from: number; life: number; size: number; path: (k: number, to: Vector3) => void };
  const BITS = 260;
  const dust = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), BITS);
  dust.frustumCulled = false;
  scene.add(dust);
  const bits: (Bit | null)[] = Array.from({ length: BITS }, () => null);
  const TONES = { read: ["green", "gray-100", "green"], write: ["amber", "gray-100", "amber"], smoke: ["gray-300", "gray-400", "gray-500"] };
  let slot = 0;
  const ghost = new Object3D(), tint = new Color();
  const emit = (tone: keyof typeof TONES, bit: Bit) => {
    dust.setColorAt(slot, tint.set(palette(TONES[tone][slot % 3])));
    if (dust.instanceColor) dust.instanceColor.needsUpdate = true;
    bits[slot] = bit;
    slot = (slot + 1) % BITS;
  };
  const burst = (tone: keyof typeof TONES, at: Vector3, count = 26) => {
    if (still) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, out = 2 + Math.random() * 3.4, up = 3 + Math.random() * 4.5;
      emit(tone, { from: time, life: 0.6 + Math.random() * 0.5, size: 0.35 + Math.random() * 0.35, path: (k, to) => to.set(at.x + Math.cos(a) * out * k, at.y + up * k - 7 * k * k, at.z + Math.sin(a) * out * k) });
    }
  };

  // --- time ---
  type Tween = { start: number; seconds: number; step: (k: number) => void; done: () => void };
  let tweens: Tween[] = [];
  let playing = false, raf = 0, timer = 0, last = 0, time = 0, fit = 1, dragging = false;
  const story = { api: false, awake: false, asking: false, talking: false };
  const tween = (seconds: number, step: (k: number) => void) =>
    new Promise<void>((done) => {
      if (still) {
        step(1);
        draw();
        return done();
      }
      step(0);
      tweens.push({ start: time, seconds, step, done });
      wake();
    });

  // --- camera ---
  const view = { yaw: 0.42, pitch: 0.46, dist: FAR, at: new Vector3(0, 1, 0) };
  const goal = { yaw: 0.42, pitch: 0.46, dist: FAR, at: new Vector3(0, 1, 0) };
  const aim = (id: IslandId | null) => {
    const dev = id === "dev"; // seen from higher, over the terminal of the next island
    if (id) goal.at.set(...PLACES[id]).add(dev ? new Vector3(1, 3.5, 0) : new Vector3(0, 4, 0));
    else goal.at.set(0, 1, 0);
    goal.dist = dev ? 42 : id ? NEAR : FAR;
    goal.pitch = dev ? 0.62 : 0.46;
    ISLANDS.forEach((other) =>
      islands[other].traverse((o) => {
        if (!(o instanceof Mesh)) return;
        const m = o.material as MeshStandardMaterial;
        m.userData.color ??= m.color.clone();
        m.color.copy(m.userData.color as Color).multiplyScalar(!id || id === other ? 1 : 0.4);
      }),
    );
    wake();
  };

  const SPOTS: Record<Spot, [IslandId, number, number, number]> = {
    dev: ["dev", 0, 11, 0], tasks: ["tasks", 0, 14.4, 0], agents: ["agents", -4.6, 11.6, 1], swamp: ["swamp", 0, 6.6, 0],
    api: ["dev", 5, 6.4, 3], card: ["tasks", COLUMNS[0], row(2) - 0.2, FRONT], robot: ["agents", -4.6, 10.2, 1], frog: ["swamp", 0, 6, 1.6],
  };
  const spots = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const on = (p: Vector3) => {
      p.project(camera);
      return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
    };
    SPOTS.api[2] = story.api ? 6.4 : 10; // over the smoke
    const all = Object.fromEntries(Object.entries(SPOTS).map(([name, [id, x, y, z]]) => [name, on(new Vector3(x, y, z).add(islands[id].position))]));
    return all as Spots;
  };

  // --- drawing ---
  const idle = () => {
    const t = still ? 0.4 : time;
    ISLANDS.forEach((id, i) => (islands[id].position.y = PLACES[id][1] + (still ? 0 : Math.sin(t * 0.9 + i * 1.7) * 0.4)));
    around.move(t);
    pad.position.y = -0.7 + Math.sin(t * 1.4) * 0.07;
    sign.visible = story.asking;
    sign.position.y = 1.2 + Math.abs(Math.sin(t * 3.2)) * 0.8;
    apiOn.visible = lamp.visible = story.api;
    apiOff.visible = !story.api;
    smoke.forEach((g, i) => {
      const k = (t * 0.45 + i / smoke.length) % 1;
      g.visible = !story.api;
      g.position.set(5 + Math.sin(i * 2.1 + k * 4) * 0.8, 4 + k * 5.5, 3);
      g.scale.setScalar(0.3 + Math.sin(k * Math.PI) * 0.8);
    });
    bot.open.visible = story.awake;
    bot.closed.visible = !story.awake;
    zzz.forEach((g, i) => {
      const k = (t * 0.35 + i / zzz.length) % 1;
      g.visible = !story.awake;
      g.position.set(-1.6 + k * 2.6, 7.2 + k * 4, 1.6);
      g.scale.setScalar(0.4 + k * 0.8);
    });
  };
  /** Moves the cubes; true while there is any in the air. */
  const sprinkle = () => {
    let any = false;
    bits.forEach((bit, i) => {
      const k = bit ? (time - bit.from) / bit.life : 1;
      if (bit && k < 1) {
        any = true;
        bit.path(Math.max(0, k), ghost.position);
        ghost.rotation.set(k * 4 + i, k * 5, 0);
        ghost.scale.setScalar(k < 0 ? 0 : bit.size * Math.min(1, k * 8) * (1 - k * k * 0.85));
      } else {
        bits[i] = null;
        ghost.scale.setScalar(0);
      }
      ghost.updateMatrix();
      dust.setMatrixAt(i, ghost.matrix);
    });
    dust.instanceMatrix.needsUpdate = true;
    return any;
  };
  const breathe = () => {
    if (still) {
      toad.lids.forEach((lid) => (lid.visible = false));
      return;
    }
    toad.head.rotation.x = story.talking ? -0.1 - Math.abs(Math.sin(time * 9)) * 0.22 : -Math.max(0, Math.sin(time * 1.1)) * 0.04;
    toad.lids.forEach((lid) => (lid.visible = time % 3.4 < 0.13));
    // the robot types while it is awake
    bot.arms.forEach((arm, i) => (arm.rotation.x = story.awake ? -0.9 + Math.sin(time * 11 + i * 2.4) * 0.22 : 0));
    bot.head.rotation.x = story.awake ? 0 : 0.16 + Math.sin(time * 1.2) * 0.04;
    robot.scale.y = 1 + 0.012 * Math.sin(time * 1.2);
  };
  let flying = false;
  const draw = () => {
    idle();
    breathe();
    flying = sprinkle();
    const d = view.dist * fit;
    camera.position.set(view.at.x + d * Math.cos(view.pitch) * Math.sin(view.yaw), view.at.y + d * Math.sin(view.pitch), view.at.z + d * Math.cos(view.pitch) * Math.cos(view.yaw));
    camera.lookAt(view.at);
    renderer.render(scene, camera);
    onFrame?.(spots());
  };
  const approach = (dt: number) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 3.6);
    const gap = Math.abs(goal.yaw - view.yaw) + Math.abs(goal.pitch - view.pitch) + Math.abs(goal.dist - view.dist) / 50 + goal.at.distanceTo(view.at) / 20;
    view.yaw += (goal.yaw - view.yaw) * k;
    view.pitch += (goal.pitch - view.pitch) * k;
    view.dist += (goal.dist - view.dist) * k;
    view.at.lerp(goal.at, k);
    return !still && gap > 0.003;
  };
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    time += dt;
    const ended: Tween[] = [];
    for (const w of tweens) {
      const k = Math.min(1, (time - w.start) / w.seconds);
      w.step(k);
      if (k === 1) ended.push(w);
    }
    tweens = tweens.filter((w) => !ended.includes(w));
    const busy = approach(dt);
    draw();
    ended.forEach((w) => w.done());
    if (!playing || still) return;
    // Smooth while something happens, fewer frames a second otherwise.
    if (busy || dragging || flying || tweens.length) raf = requestAnimationFrame(frame);
    else timer = window.setTimeout(wake, 1000 / IDLE_FPS);
  };
  function wake() {
    clearTimeout(timer);
    if (playing && !raf) raf = requestAnimationFrame(frame);
  }

  // --- the story ---
  const drowse = (k: number) => {
    robot.rotation.x = 0.06 * (1 - k);
    robot.position.y = FLOOR;
  };
  const above = (id: IslandId, y = 7) => new Vector3(...PLACES[id]).add(new Vector3(0, y, 0));
  const apiAt = above("dev", 0).add(new Vector3(5, 0, 3));

  const reset = () => {
    tweens = []; // what was moving never ends, so the sequence that waited for it stops there
    Object.assign(story, { api: false, awake: false, asking: false, talking: false });
    bits.fill(null);
    fresh.visible = false;
    fresh.position.set(COLUMNS[0], row(2), FRONT);
    fresh.scale.setScalar(1);
    typed.forEach((g) => (g.visible = false));
    frog.position.y = FROG_Y;
    frog.rotation.set(0, 0, 0);
    api.rotation.z = 0.09;
    api.position.y = LEAN;
    drowse(0);
    aim(null);
  };
  reset();

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit = Math.max(1, 1.5 / camera.aspect); // a narrow canvas looks from farther away
    if (playing) draw();
  };
  const sized = new ResizeObserver(resize);
  sized.observe(canvas);

  const ray = new Raycaster();
  let from = { x: 0, y: 0, yaw: 0, pitch: 0 }, moved = false;
  const down = (e: PointerEvent) => {
    if (e.button) return;
    dragging = true;
    moved = false;
    from = { x: e.clientX, y: e.clientY, yaw: goal.yaw, pitch: goal.pitch };
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    goal.yaw = from.yaw - dx * 0.008;
    goal.pitch = Math.min(1.1, Math.max(0.15, from.pitch + dy * 0.005));
    wake();
  };
  const up = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (moved || e.type === "pointercancel") return;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
    let hit: Object3D | null | undefined = ray.intersectObjects(Object.values(islands), true)[0]?.object;
    while (hit && !hit.userData.id) hit = hit.parent;
    if (hit) onPick(hit.userData.id as IslandId);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  resize();

  const play = (on: boolean) => {
    playing = on;
    if (on) {
      last = performance.now();
      wake();
    } else {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  return {
    focus: aim,
    turn(by) {
      goal.yaw += by;
      wake();
    },
    play,
    reset,
    jump({ card, api: up, awake }) {
      reset();
      fresh.visible = card !== "none";
      if (card === "done") fresh.position.set(COLUMNS[2], row(1), FRONT);
      story.api = up;
      if (up) api.rotation.z = api.position.y = 0;
      story.awake = awake;
      if (awake) drowse(1);
      typed.forEach((g) => {
        g.visible = awake;
        g.scale.x = 1;
      });
    },
    wait: (seconds) => tween(still ? 0 : seconds, () => {}),
    async fly(a, b, tone) {
      const start = above(a, 5), end = b === "dev" ? apiAt.clone().add(new Vector3(0, 5, 0)) : b === "tasks" ? above(b, 8).add(new Vector3(-5, 0, -1)) : above(b, 5);
      if (still) return aim(b);
      aim(null);
      // both ends in view: the message is what moves, not the camera
      goal.at.copy(start).lerp(end, 0.5).multiplyScalar(0.8);
      goal.dist = FAR * 0.78;
      await tween(0.7, () => {});
      burst(tone, start, 14);
      for (let i = 0; i < 90; i++) {
        const late = (i / 90) * 1.1, side = (Math.random() - 0.5) * 2.2, high = 8 + (Math.random() - 0.5) * 3, deep = (Math.random() - 0.5) * 2.2;
        emit(tone, {
          from: time + late, life: 1.15, size: 0.3 + Math.random() * 0.5,
          path: (k, to) => {
            const wide = Math.sin(k * Math.PI);
            to.lerpVectors(start, end, smooth(k));
            to.x += side * wide + Math.sin(k * 9 + i) * 0.35;
            to.y += high * wide;
            to.z += deep * wide;
          },
        });
      }
      await tween(1.9, () => {});
      burst(tone, end);
      aim(b);
      await tween(0.6, () => {});
    },
    async scan() {
      if (still) return;
      for (let i = 0; i < 70; i++) {
        const turn = i * 0.36, late = i * 0.018;
        emit("read", { from: time + late, life: 1.2, size: 0.4, path: (k, to) => to.set(apiAt.x + Math.cos(turn + k * 3) * 4.4, apiAt.y + 0.4 + k * 6.5, apiAt.z + Math.sin(turn + k * 3) * 4.4) });
      }
      await tween(2, () => {});
    },
    talk(on) {
      story.talking = on;
      wake();
    },
    ask(on) {
      story.asking = on;
      if (still) draw();
      wake();
    },
    react: (how) =>
      tween(how === "yes" ? 0.8 : 0.7, (k) => {
        const s = Math.sin(k * Math.PI);
        frog.position.y = FROG_Y + (how === "yes" ? s * 4 : how === "no" ? 0 : s * 0.9);
        frog.rotation.y = how === "no" ? Math.sin(k * Math.PI * 4) * 0.25 : 0;
        frog.rotation.x = how === "heard" ? s * 0.18 : 0;
      }),
    async landCard() {
      fresh.visible = true;
      burst("write", above("tasks", row(2) + 1).add(new Vector3(COLUMNS[0], 0, 0)), 30);
      await tween(0.7, (k) => {
        const e = back(k);
        fresh.position.set(COLUMNS[0], row(2) + (1 - e) * 5, FRONT + (1 - e) * 7);
        fresh.scale.setScalar(0.6 + 0.4 * e);
      });
    },
    async startApi() {
      await tween(0.35, (k) => (api.position.y = Math.max(LEAN, Math.sin((k * Math.PI) / 2) * 3)));
      story.api = true;
      burst("read", apiAt.clone().add(new Vector3(0, 4, 0)), 36);
      await tween(0.45, (k) => {
        api.position.y = 3 * (1 - k * k);
        api.rotation.z = 0.09 * (1 - k);
      });
    },
    async wake() {
      story.awake = true;
      await tween(0.6, (k) => {
        drowse(back(k));
        robot.position.y = Math.sin(k * Math.PI) * 2;
      });
      robot.position.y = FLOOR;
      for (const g of typed) {
        g.visible = true;
        await tween(0.28, (k) => (g.scale.x = 0.05 + 0.95 * k));
      }
    },
    finishCard: () =>
      tween(1, (k) => {
        const e = smooth(k);
        fresh.position.set(COLUMNS[0] + (COLUMNS[2] - COLUMNS[0]) * e, row(2) + (row(1) - row(2)) * e, FRONT + Math.sin(e * Math.PI) * 4);
      }),
    dispose() {
      play(false);
      tweens = [];
      sized.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      for (const many of [dust, ...around.meshes]) many.dispose();
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as MeshStandardMaterial).dispose();
        }
      });
      atlas.texture.dispose();
      make.falling.dispose();
      renderer.dispose();
    },
  };
}
