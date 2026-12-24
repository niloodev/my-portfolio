// devland.3d: the four islands of frog-devland as a small world of blocks. The frog goes to the problem that the visitor
// picks, and what happens there comes from story.ts. Loaded only when the visitor turns it on (this file and three.js are
// never in the first bundle). There are no model files: blocks.ts paints the boxes and things.ts builds the shapes.
import {
  BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, type MeshStandardMaterial,
  NeutralToneMapping, Object3D, PCFShadowMap, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from "three";
import { Atlas } from "./blocks";
import { nature } from "./nature";
import { type Ask, disk, HOME, memory, type Problem, type Request, START, type World } from "./story";
import { type Palette, things } from "./things";

export const ISLANDS = ["dev", "tasks", "agents", "swamp"] as const;
export type IslandId = (typeof ISLANDS)[number];
export type { Palette };
/** What the visitor may point at in the scene. */
export type Pick = Problem | "frog" | "bug" | "duck" | "robot" | "board";
/** Points that the page may label, in CSS pixels of the canvas. */
export type Spot = Pick | IslandId | "side" | "feet" | "card" | "window0" | "window1" | "window2" | "window3";
export type Spots = Record<Spot, { x: number; y: number }>;

const PIXEL = 0.3; // the size of one pixel of texture in the scene
const IDLE_FPS = 24;
const FAR = 95, YAW = 0.42;
const PLACES: Record<IslandId, [number, number, number]> = { dev: [-14.5, 1.5, -11], tasks: [14.5, 4, -11], agents: [-14.5, -2, 14], swamp: [14.5, 0, 14] };
const COLUMNS = [-5.7, 0, 5.7];

// The lily pads where the frog lands, and which one it reaches from which
const PADS = { dev: [0, 2.9, -1.4], agents: [-0.6, -1.8, 24.4], tasks: [14, 2.4, 6.4] } as const;
type Pad = keyof typeof PADS | "home";
const NEXT: Record<Pad, Pad[]> = { home: ["dev", "tasks", "agents"], dev: ["home", "tasks"], tasks: ["home", "dev"], agents: ["home"] };
const way = (from: Pad, to: Pad): Pad[] => {
  const seen: Pad[][] = [[from]];
  for (const path of seen) {
    if (path[path.length - 1] === to) return path.slice(1);
    for (const n of NEXT[path[path.length - 1]]) if (!path.includes(n)) seen.push([...path, n]);
  }
  return [];
};

/** Where the camera looks when it gets closer: the island and the frog in the same picture. */
const VIEWS: Record<IslandId, { at: [number, number, number]; dist: number; pitch: number; yaw: number }> = {
  dev: { at: [-9, 4.6, -6.6], dist: 54, pitch: 0.67, yaw: 0.64 }, agents: { at: [-8.6, 4, 16.6], dist: 56, pitch: 0.4, yaw: 0.36 },
  tasks: { at: [12.6, 6.8, -6], dist: 56, pitch: 0.38, yaw: 0.2 }, swamp: { at: [14.5, 4, 14], dist: 46, pitch: 0.46, yaw: YAW },
};

export type Devland = {
  /** Gets closer to an island, or back to all of them. */
  focus: (id: IslandId | null) => void;
  /** Turns the scene, in radians. */
  turn: (by: number) => void;
  /** Whether the scene may draw at all (its screen is on and the tab is visible). */
  play: (on: boolean) => void;
  /** Shows a world as it is, without animations. */
  set: (world: World) => void;
  wait: (seconds: number) => Promise<void>;
  /** The frog jumps from pad to pad until the problem, the board or its pond. The camera goes along, once. */
  go: (to: Problem | "tasks" | "home") => Promise<void>;
  /** The frog looks at the problem: small cubes go up around it. */
  scan: (at: Problem) => Promise<void>;
  /** Everything stops except the frog, that raises its hand, and sweats when the request is a dangerous one. */
  freeze: (on: boolean, worried?: boolean) => void;
  /** What a yes would do, `k` from 0 to 1, while the button is held. */
  preview: (ask: Request, k: number) => void;
  /** What happens after a yes. The boxes of the cache go one by one, with `eat`. */
  act: (ask: Exclude<Ask, "clean">) => Promise<void>;
  /** The frog eats the next box; false when there are none left. */
  eat: () => Promise<boolean>;
  /** `phew` is the no to something dangerous: a relief. */
  react: (how: "yes" | "no" | "phew") => Promise<void>;
  /** The frog's mouth moves while its bubble is new. */
  talk: (on: boolean) => void;
  /** Hearts, as in the app. */
  pet: () => Promise<void>;
  /** Everything is solved: a jump, and hearts. */
  cheer: () => Promise<void>;
  /** It looks at the duck, the robot or the board. The duck and the robot jump. */
  look: (at: "duck" | "robot" | "board") => Promise<void>;
  /** It eats the mosquito that was around it. */
  snap: () => Promise<void>;
  /** The visitor points at a problem: its things move more. */
  hint: (at: Pick | null) => void;
  dispose: () => void;
};
type Options = {
  palette: Palette;
  /** No motion: every change is immediate. */
  still: boolean;
  onPick: (what: Pick) => void;
  onFrame?: (spots: Spots) => void;
};

const smooth = (k: number) => k * k * (3 - 2 * k);
const back = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** Throws when the browser has no WebGL. */
export function createDevland(canvas: HTMLCanvasElement, { palette, still, onPick, onFrame }: Options): Devland {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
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

  /** Lets the visitor point at something. */
  const touch: Object3D[] = [];
  const mark = <T extends Object3D>(what: Pick, o: T) => {
    o.userData.pick = what;
    touch.push(o);
    return o;
  };

  // Dev: the computer that suffers, its containers and the boxes of the cache
  const pc = make.computer();
  const computer = mark("ram", put("dev", pc.root, -4.2, 0, -0.4, 0.25));
  const containers = ([[5, 0, 3, 0.5], [5.1, 3.9, -5.4, Math.PI / 2 + 0.06], [5, 0, -5.4, Math.PI / 2]] as const).map(([x, y, z, turn], i) => {
    const g = mark("containers", put("dev", make.container(true), x, y, z, turn)), on = g.children[0], off = make.container(false);
    off.scale.setScalar(PIXEL);
    g.add(off);
    const lamp = i < 2 ? make.lamp() : null; // the last one is under another
    if (lamp) {
      lamp.scale.setScalar(PIXEL);
      lamp.position.y = 13 * PIXEL;
      g.add(lamp);
    }
    return { g, on, off, lamp, y, up: true };
  });
  const cables = [true, false].map((on) => put("dev", make.cable(on), 0, 0, 0));
  put("dev", make.tree(["#4f8f4a", "#5a9d54", "#457f41"]), -7.4, 0, -7.2);
  put("dev", make.antenna(), -0.4, 0, -8.6);
  put("dev", make.mug(), -8.3, 0, 5.9, 0.3);
  put("dev", make.spring(), 24 * PIXEL, 0, -4 * PIXEL);
  put("dev", make.stream(18, 8), 32.5 * PIXEL, -0.8, -4 * PIXEL);
  put("dev", make.fall(8, 60), 41 * PIXEL, -0.65, -4 * PIXEL, Math.PI / 2);
  const crates = ([[-3.6, 4.2, 6.9, 0.3], [-4.7, 2.1, 6.8, 0.1], [-2.5, 2.1, 7, -0.2], [-5.8, 0, 6.9, 0.05], [-3.6, 0, 6.8, -0.08], [-1.4, 0, 7.1, 0.12]] as const).map(([x, y, z, turn], i) => ({ g: mark("disk", put("dev", make.crate(i), x, y, z, turn)), at: new Vector3(x, y, z), turn }));
  const smoke = Array.from({ length: 6 }, (_, i) => put("dev", make.smoke(i), 0, 0, 0));

  // Task Land: the board, and the card of the story
  mark("board", put("tasks", make.board(COLUMNS.map((x) => x / PIXEL)), 0, 0, -2.4));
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
  const robot = mark("robot", put("agents", bot.root, -4.6, FLOOR, 1, 0.4));
  put("agents", make.dock(), -4.6, 0, 1, 0.4);
  put("agents", make.keys(), -4.6, FLOOR, 1, 0.4);
  put("agents", make.rack(), -4.4, 0, -6.6, 0.15);
  put("agents", make.terminal(), 3.2, 0, -4.4, -0.12);
  [24, 16, 21, 11, 18, 8].forEach((w, i) => {
    const g = put("agents", make.typed(w, i), 0, 0, 0, -0.12);
    // on the glass of the terminal, from its left edge
    g.position.copy(new Vector3(-15.5 * PIXEL, (26.5 - i * 3.4) * PIXEL, 1.95 * PIXEL).applyAxisAngle(new Vector3(0, 1, 0), -0.12)).add(new Vector3(3.2, 0, -4.4));
  });
  put("agents", make.gauge(0.55, "green"), 4, 0, 3.4, -0.12);
  put("agents", make.gauge(0.8, "amber"), 4, 0, 5.8, -0.12);
  put("agents", make.crystals(), -8.2, 0, -5.2);
  // too many sessions: small windows around the robot, and where the idle ones are kept
  const windows = ([[-9, 8.6, 1.4], [-1.4, 10.8, 2.4], [-5, 2.1, 8.6], [7.6, 5.6, 4]] as const).map(([x, y, z], i) => {
    const g = mark("sessions", put("agents", make.session(i < 3 ? "idle" : "waiting"), x, y, z, 0.3)), kept = i < 3 ? make.session("kept") : null;
    kept?.scale.setScalar(PIXEL);
    if (kept) g.add(kept);
    return { g, open: g.children[0], kept, from: new Vector3(x, y, z), to: new Vector3(-8 + i * 2.9, 0.9, 6.7) };
  });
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
  const duck = mark("duck", put("swamp", make.duck(), -2.3, -0.75, 9.9, -0.9));

  // The frog that stands for the Wooglet: it lives in the pond, and it goes where the problem is
  const toad = make.frog(), frog = mark("frog", new Group());
  toad.root.scale.setScalar(PIXEL);
  frog.add(toad.root);
  frog.scale.setScalar(1.25);
  pad.scale.setScalar(1.25);
  scene.add(frog);
  const pads = Object.fromEntries(
    (Object.keys(PADS) as (keyof typeof PADS)[]).map((name, i) => {
      const g = new Group(), leaf = make.lilyPad(name === "tasks" ? 12 : 13);
      leaf.scale.setScalar(PIXEL * 1.25);
      g.add(leaf);
      g.rotation.y = i * 1.3;
      g.position.fromArray(PADS[name]);
      scene.add(g);
      return [name, g];
    }),
  ) as Record<keyof typeof PADS, Group>;
  const bug = mark("bug", make.mosquito());
  bug.scale.setScalar(PIXEL);
  const hearts = Array.from({ length: 5 }, () => make.heart());
  scene.add(bug, ...hearts);

  const around = nature(make, put, islands, PIXEL);
  scene.add(...around.meshes);

  // Messages between the islands: a stream of small cubes, and a burst of them where something changes
  type Bit = { from: number; life: number; size: number; path: (k: number, to: Vector3) => void };
  const BITS = 260;
  const dust = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), BITS);
  dust.frustumCulled = false;
  scene.add(dust);
  const bits: (Bit | null)[] = Array.from({ length: BITS }, () => null);
  const TONES = { read: ["green", "gray-100", "green"], write: ["amber", "gray-100", "amber"], smoke: ["gray-300", "gray-400", "gray-500"], sweat: ["azure", "cyan", "gray-100"] };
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
  let playing = false, raf = 0, timer = 0, last = 0, time = 0, world = 0, flow = 1, fit = 1, dragging = false;
  const now = { talking: false, frozen: false, gape: 0, bug: 0, caught: false, worried: false, since: 0, aimed: -1, pulse: 0, quack: 0, nod: 0, looks: 0, hint: null as Pick | null, hold: null as Request | null, held: 0, dark: 0, wsl: true, memory: memory(START), disk: disk(START), closed: false };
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

  // --- camera and light ---
  const view = { yaw: YAW, pitch: 0.46, dist: FAR, at: new Vector3(0, 1, 0), x: 0, y: 0 };
  const goal = { yaw: YAW, pitch: 0.46, dist: FAR, at: new Vector3(0, 1, 0), x: 0, y: 0 };
  let near: IslandId | null = null;
  /** Leaves room for the card: to the right of the frog, or under it on a narrow canvas. */
  const room = () => {
    const w = canvas.clientWidth, narrow = w < 640, tight = !narrow && w < 1000;
    goal.x = near && near !== "tasks" && !narrow ? (tight ? 0.2 : 0.13) : 0;
    goal.dist = near ? VIEWS[near].dist * (!tight ? 1 : near === "agents" ? 1.26 : 1.14) : FAR;
    goal.y = narrow ? (near ? 0.2 : 0.09) : 0;
  };
  const aim = (id: IslandId | null) => {
    const to = id && VIEWS[id];
    near = id;
    now.aimed = time;
    goal.at.fromArray(to ? to.at : [0, 1, 0]);
    goal.pitch = to ? to.pitch : 0.46;
    const yaw = to ? to.yaw : YAW;
    goal.yaw = yaw + Math.round((view.yaw - yaw) / (Math.PI * 2)) * Math.PI * 2;
    room();
    wake();
  };
  // Every island has its own light, on the colors of its materials: the frog keeps the full one
  type Lit = MeshStandardMaterial | MeshBasicMaterial;
  const lights = [...ISLANDS, null].map((id) => {
    const list = new Set<Lit>();
    if (id) islands[id].traverse((o) => o instanceof Mesh && list.add(o.material as Lit));
    else for (const m of around.meshes) list.add(m.material as Lit);
    list.forEach((m) => (m.userData.color = m.color.clone()));
    pc.fills.forEach((f) => list.delete((f.children[0] as Mesh).material as Lit)); // these change by themselves, see idle
    return { id, list, k: 0 };
  });
  const dim = (id: IslandId | null) => {
    const far = near && id !== near ? 0.45 : 1, ice = now.frozen ? 0.5 : 1;
    return far * ice * (id === "dev" ? 1 - 0.9 * Math.max(now.dark, now.hold === "shutdown" ? now.held : 0) : 1);
  };
  /** Moves the light towards what it should be; true while it is on its way. */
  const shine = (k: number) => {
    let busy = false;
    for (const l of lights) {
      const to = dim(l.id);
      if (to === l.k) continue;
      if (Math.abs(to - l.k) < 0.004) l.k = to;
      else {
        l.k += (to - l.k) * k;
        busy = true;
      }
      l.list.forEach((m) => m.color.copy(m.userData.color as Color).multiplyScalar(l.k));
    }
    return busy;
  };

  const SPOTS: [Spot, IslandId, number, number, number][] = [
    ["ram", "dev", -4.2, 10.2, -0.4], ["containers", "dev", 5, 8.8, -5.4], ["disk", "dev", -5.4, 5.2, 6.9], ["sessions", "agents", -1.4, 15.2, 2.4],
    ["card", "tasks", COLUMNS[0], 3.4, -1.4], ["duck", "swamp", -2.3, 0.6, 9.9], ["robot", "agents", -4.6, 7.6, 1], ["board", "tasks", 0, 7, -2.4],
    ["dev", "dev", 0, 0, 12.4], ["tasks", "tasks", 0, 14.6, -2.4], ["agents", "agents", 0, 0, 12.4], ["swamp", "swamp", 7.6, 0, 7.4],
  ];
  const spots = () => {
    const { w, h } = size;
    const on = (p: Vector3) => {
      p.project(camera);
      return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
    };
    const right = new Vector3(Math.cos(view.yaw), 0, -Math.sin(view.yaw)).multiplyScalar(5.4);
    const all: Partial<Spots> = { side: on(frog.position.clone().add(right).add(new Vector3(0, 5, 0))), frog: on(frog.position.clone().add(new Vector3(0, 6.4, 0))), feet: on(frog.position.clone().add(new Vector3(0, -1.6, 0))), bug: on(bug.position.clone()) };
    for (const [name, id, x, y, z] of SPOTS) all[name] = on(new Vector3(x, y, z).add(islands[id].position));
    windows.forEach(({ g }, i) => (all[`window${i as 0 | 1 | 2 | 3}`] = on(g.position.clone().add(islands.agents.position).add(new Vector3(0, 4 * g.scale.y, 0)))));
    return all as Spots;
  };

  // --- drawing ---
  /** Where the frog stands on each pad, that moves with the water or with the air. */
  const ground = (p: Pad) => (p === "home" ? new Vector3(0, -0.35, 0.2).add(islands.swamp.position) : pads[p].position.clone().add(new Vector3(0, 0.36, 0)));
  let on: Pad = "home", hopping = false;
  const LEVELS = ["red", "amber", "green"].map((t) => new Color(palette(t)));
  const idle = () => {
    const t = still ? 0.4 : world, shake = still ? 0 : 1;
    ISLANDS.forEach((id, i) => (islands[id].position.y = PLACES[id][1] + shake * Math.sin(t * 0.9 + i * 1.7) * 0.4));
    around.move(t);
    pad.position.y = -0.7 + Math.sin(t * 1.4) * 0.07;
    duck.position.y = -0.75 + Math.sin(t * 1.6) * 0.08 + now.quack * 1.6;
    duck.rotation.z = Math.sin(t * 1.6 + 1) * 0.07 * shake;
    (Object.keys(PADS) as (keyof typeof PADS)[]).forEach((name, i) => (pads[name].position.y = PADS[name][1] + shake * Math.sin(t * 1.1 + i * 1.9) * 0.2));
    if (!hopping) frog.position.copy(ground(on));

    // the computer swells with its memory, and smokes; its face and its bars say the same
    const heavy = Math.max(0, (now.memory - 0.35) / 0.6), more = (p: Pick) => (now.hint === p ? 2.2 : 1);
    computer.scale.setScalar(1 + now.pulse * 0.08 + heavy * (0.09 + shake * Math.sin(t * 5) * 0.018 * more("ram")));
    computer.rotation.z = shake * heavy * Math.sin(t * 17) * 0.006 * more("ram");
    const full = 0.55 * now.memory + 0.45 * now.disk, face = full > 0.7 ? 0 : full > 0.4 ? 1 : 2;
    pc.faces.forEach((f, i) => (f.visible = i === face));
    [now.memory, now.disk].forEach((k, i) => {
      pc.fills[i].scale.x = Math.max(0.02, k);
      const m = (pc.fills[i].children[0] as Mesh).material as MeshBasicMaterial;
      m.color.copy(k > 0.8 ? LEVELS[0] : k > 0.4 ? LEVELS[1] : LEVELS[2]).multiplyScalar(lights[0].k);
    });
    smoke.forEach((g, i) => {
      const k = (t * 0.4 + i / smoke.length) % 1;
      g.visible = heavy > 0.45;
      g.position.set(-4.4 + Math.sin(i * 2.1 + k * 4) * 0.9, 9.4 + k * 4.5, -1.4);
      g.scale.setScalar((0.2 + Math.sin(k * Math.PI) * 0.7) * heavy);
    });
    cables[0].visible = now.wsl;
    cables[1].visible = !now.wsl;
    containers.forEach((c, i) => {
      c.on.visible = c.up;
      c.off.visible = !c.up;
      if (c.lamp) c.lamp.visible = c.up && (still || now.frozen || Math.sin(t * 6 + i) > -0.6);
      c.g.rotation.z = c.up ? shake * Math.sin(t * 21 + i * 2) * 0.007 * more("containers") : 0;
    });
    const shaking = now.hold === "clean" ? now.held : 0;
    crates.forEach(({ g, turn }, i) => {
      g.rotation.y = turn + shake * Math.sin(t * 2.2 + i) * 0.03 * more("disk") + Math.sin(time * 40 + i) * 0.09 * shaking;
      g.scale.setScalar(1 - 0.05 * shaking);
    });

    // the robot works; the idle sessions sleep around it
    bot.open.visible = true;
    bot.closed.visible = false;
    windows.forEach((w, i) => {
      if (!now.closed || !w.kept) w.g.position.y = w.from.y + shake * Math.sin(t * 1.5 + i * 1.4) * 0.3 * more("sessions");
      if (w.kept) w.kept.visible = now.closed;
      w.open.visible = !now.closed || !w.kept;
      w.g.rotation.y = 0.3 + shake * Math.sin(t * 0.8 + i) * 0.08;
    });
    zzz.forEach((g, i) => {
      const k = (t * 0.3 + i / zzz.length) % 1;
      g.visible = !now.closed;
      g.position.copy(windows[i].from).add(new Vector3((i === 2 ? -1 : 1) * (1.4 + k * 1.2), 3.6 + k * 2.4, 0.4));
      g.scale.setScalar((0.3 + k * 0.5) * Math.min(1, (1 - k) * 6));
    });

    const turn = time * 1.5;
    bug.visible = now.bug <= time && !now.frozen;
    // from side to side behind its head, never over its mouth
    if (!now.caught) bug.position.set(Math.cos(turn) * 5, 7.4 + Math.sin(turn * 2) * 0.7, -2.6).add(frog.position);
    bug.rotation.y = Math.sin(turn) > 0 ? -1.2 : 1.9;
    bug.children.forEach((c, i) => i && (c.scale.y = 1 + Math.sin(time * 60) * 2));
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
    toad.hand.visible = now.frozen;
    toad.down.visible = !now.frozen;
    toad.sweat.visible = now.frozen && now.worried;
    toad.head.rotation.x = -now.gape * 0.62;
    toad.lids.forEach((lid) => (lid.visible = !still && time % 3.4 < 0.13));
    if (still) return;
    if (!now.gape) toad.head.rotation.x = now.talking ? -0.1 - Math.abs(Math.sin(time * 9)) * 0.22 : -Math.max(0, Math.sin(time * 1.1)) * 0.04;
    toad.hand.rotation.z = 0.28 + Math.sin(time * 5) * 0.16;
    toad.hand.scale.setScalar(0.3 + 0.7 * back(Math.min(1, (time - now.since) / 0.18)));
    toad.sweat.position.y = 6.4 - ((time * 0.5) % 1) * 3.4;
    // the robot types
    bot.arms.forEach((arm, i) => (arm.rotation.x = -0.9 + Math.sin(world * 11 + i * 2.4) * 0.22));
    robot.position.y = FLOOR + now.nod * 1.4;
    robot.scale.y = 1 + 0.012 * Math.sin(world * 1.2);
  };
  let flying = false;
  const size = { w: 1, h: 1 };
  let gone = false;
  const draw = () => {
    if (gone) return;
    idle();
    breathe();
    if (still) shine(1);
    flying = sprinkle();
    const d = view.dist * fit;
    camera.position.set(view.at.x + d * Math.cos(view.pitch) * Math.sin(view.yaw), view.at.y + d * Math.sin(view.pitch), view.at.z + d * Math.cos(view.pitch) * Math.cos(view.yaw));
    camera.lookAt(view.at);
    camera.setViewOffset(size.w, size.h, view.x * size.w, view.y * size.h, size.w, size.h);
    renderer.render(scene, camera);
    onFrame?.(spots());
  };
  const approach = (dt: number) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 3.6 * Math.min(1, Math.max(0.05, (time - now.aimed) / 0.25))); // it starts softly
    const gap = Math.abs(goal.yaw - view.yaw) + Math.abs(goal.pitch - view.pitch) + Math.abs(goal.dist - view.dist) / 50 + goal.at.distanceTo(view.at) / 20 + Math.abs(goal.x - view.x) + Math.abs(goal.y - view.y);
    view.yaw += (goal.yaw - view.yaw) * k;
    view.pitch += (goal.pitch - view.pitch) * k;
    view.dist += (goal.dist - view.dist) * k;
    view.at.lerp(goal.at, k);
    view.x += (goal.x - view.x) * k;
    view.y += (goal.y - view.y) * k;
    const lit = shine(still || now.hold ? 1 : 1 - Math.exp(-dt * 9));
    flow += ((now.frozen ? 0 : 1) - flow) * (still ? 1 : 1 - Math.exp(-dt * 10));
    return !still && (gap > 0.003 || lit);
  };
  const frame = (at: number) => {
    raf = 0;
    const dt = Math.min(0.1, (at - last) / 1000);
    last = at;
    time += dt;
    world += dt * flow;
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
  const spot = (id: IslandId, x: number, y: number, z: number) => new Vector3(x, y, z).add(islands[id].position);
  const target = (p: Problem) => (p === "ram" ? spot("dev", -4.2, 3, -0.4) : p === "containers" ? spot("dev", 5, 2, -1.2) : p === "disk" ? spot("dev", -3.6, 1, 6.9) : spot("agents", 1, 5, 1));
  const slide = (seconds: number, to: { memory?: number; disk?: number }) => {
    const a = now.memory, b = now.disk;
    return tween(seconds, (k) => {
      now.memory = a + ((to.memory ?? a) - a) * smooth(k);
      now.disk = b + ((to.disk ?? b) - b) * smooth(k);
    });
  };
  const face = (to: Vector3 | null, seconds = 0.22) => {
    const from = frog.rotation.y, want = to ? Math.atan2(to.x - frog.position.x, to.z - frog.position.z) : 0.3;
    const by = Math.atan2(Math.sin(want - from), Math.cos(want - from));
    return tween(seconds, (k) => (frog.rotation.y = from + by * smooth(k)));
  };
  const hop = async (to: Pad, away?: () => void) => {
    await Promise.all([
      face(ground(to), 0.12),
      tween(0.14, (k) => frog.scale.set(1.25 + 0.12 * smooth(k), 1.25 - 0.22 * smooth(k), 1.25 + 0.12 * smooth(k))),
    ]);
    const from = on, far = ground(from).distanceTo(ground(to));
    hopping = true;
    const seconds = 0.36 + far * 0.014;
    let left = false;
    await tween(seconds, (k) => {
      if (!left && (k === 1 || k * seconds > 0.15)) {
        left = true;
        away?.();
      }
      frog.position.lerpVectors(ground(from), ground(to), k).y += Math.sin(k * Math.PI) * (6 + far * 0.36); // over the willow
      const s = Math.sin(Math.sqrt(k) * Math.PI) - 0.9 * Math.max(0, 1 - k * 8); // still crouched when it leaves, longest on the way up
      frog.scale.set(1.25 - 0.13 * s, 1.25 + 0.24 * s, 1.25 - 0.13 * s);
    });
    on = to;
    hopping = false;
    burst("sweat", ground(to), 8);
    await tween(0.14, (k) => {
      const s = Math.sin(k * Math.PI);
      frog.scale.set(1.25 + 0.16 * s, 1.25 - 0.26 * s, 1.25 + 0.16 * s);
    });
  };
  /** The camera leaves a little after the last jump, so the frog is always in the picture. */
  const travel = async (to: Pad, view: IslandId | null, turn = true) => {
    if (on === to) aim(view);
    for (const p of still ? (on === to ? [] : [to]) : way(on, to)) {
      await hop(p, p === to ? () => aim(view) : undefined);
    }
    if (turn || still) await face(null);
  };
  /** The tongue goes out to something, that comes back with it. */
  const lick = async (at: Vector3, hold: (where: Vector3, k: number) => void) => {
    await face(at, 0.14);
    const mouth = new Vector3(0, 6.4, 6).multiplyScalar(PIXEL).applyMatrix4(frog.matrixWorld), gap = at.clone().sub(mouth), far = gap.length() / (PIXEL * 1.25);
    toad.tongue.rotation.x = -Math.atan2(gap.y, Math.hypot(gap.x, gap.z));
    toad.tongue.visible = true;
    await tween(0.1, (k) => {
      now.gape = 1;
      toad.tongue.scale.z = Math.max(0.01, far * k);
    });
    const tip = new Vector3();
    await tween(0.16, (k) => {
      toad.tongue.scale.z = Math.max(0.01, far * (1 - k));
      hold(tip.copy(mouth).addScaledVector(gap, 1 - k), k);
    });
    toad.tongue.visible = false;
    now.gape = 0;
    await tween(0.14, (k) => {
      const s = Math.sin(k * Math.PI);
      frog.scale.set(1.25 + 0.14 * s, 1.25 - 0.1 * s, 1.25 + 0.14 * s);
    });
  };
  /** The computer breathes out. */
  const relief = () => tween(0.3, (k) => (now.pulse = Math.sin(k * Math.PI)));
  const stopOne = async (i: number) => {
    const c = containers[i];
    if (!c.up) return;
    const lift = i === 2 ? 0 : 1.1; // the last one has another on top
    await tween(0.16, (k) => (c.g.position.y = c.y + Math.sin((k * Math.PI) / 2) * lift));
    c.up = false;
    await tween(0.16, (k) => (c.g.position.y = c.y + lift * (1 - k * k)));
    burst("smoke", c.g.position.clone().add(islands.dev.position).add(new Vector3(0, 1, 0)), 14);
  };

  let start = 0;
  const set = (w: World) => {
    start++;
    tweens = []; // what was moving never ends, so the sequence that waited for it stops there
    bits.fill(null);
    Object.assign(now, { talking: false, frozen: false, gape: 0, hold: null, held: 0, dark: 0, bug: 0, caught: false, worried: false, pulse: 0, quack: 0, nod: 0, looks: 0, wsl: w.wsl, memory: memory(w), disk: disk(w), closed: !w.idle });
    hopping = false;
    frog.scale.setScalar(1.25);
    frog.rotation.set(0, 0.3, 0);
    toad.tongue.visible = false;
    hearts.forEach((h) => (h.visible = false));
    containers.forEach((c) => {
      c.up = w.containers;
      c.g.position.y = c.y;
    });
    crates.forEach(({ g, at }) => {
      g.visible = w.cache;
      g.position.copy(at);
    });
    windows.forEach((x) => {
      x.g.position.copy(now.closed && x.kept ? x.to : x.from);
      x.g.scale.setScalar(now.closed && x.kept ? 0.52 : 1);
    });
    fresh.visible = w.noted;
    fresh.position.set(COLUMNS[0], row(2), FRONT);
    fresh.scale.setScalar(1);
    wake();
  };

  set(START);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit = Math.max(1, 1.5 / camera.aspect); // a narrow canvas looks from farther away
    Object.assign(size, { w, h });
    room();
    if (playing) draw();
  };
  const sized = new ResizeObserver(resize);
  sized.observe(canvas);

  const shown = (o: Object3D | null): boolean => !o || (o.visible && shown(o.parent));
  const ray = new Raycaster();
  let from = { x: 0, y: 0, yaw: 0, pitch: 0 }, moved = false;
  const down = (e: PointerEvent) => {
    if (e.button) return;
    dragging = true;
    moved = false;
    from = { x: e.clientX, y: e.clientY, yaw: goal.yaw, pitch: goal.pitch };
    canvas.setPointerCapture(e.pointerId);
  };
  const point = (e: PointerEvent): Pick | null => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
    for (const { object } of ray.intersectObjects(touch, true)) {
      let o: Object3D | null = object;
      if (!shown(o)) continue;
      while (o && !o.userData.pick) o = o.parent;
      if (o) return o.userData.pick as Pick;
    }
    return null;
  };
  let looked = 0;
  const move = (e: PointerEvent) => {
    if (!dragging) {
      if (e.pointerType !== "mouse" || e.timeStamp - looked < 60) return;
      looked = e.timeStamp;
      now.hint = point(e);
      canvas.style.cursor = now.hint ? "pointer" : "";
      return;
    }
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (!moved) return;
    goal.yaw = from.yaw - dx * 0.008;
    goal.pitch = Math.min(1.1, Math.max(0.15, from.pitch + dy * 0.005));
    wake();
  };
  const up = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    const what = moved || e.type === "pointercancel" ? null : point(e);
    if (what) onPick(what);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  const leave = () => (now.hint = null);
  canvas.addEventListener("pointerleave", leave);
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
    set,
    // without motion there is still time to read, and a new start still cancels it
    wait: (seconds) => (still ? new Promise((done) => { const mine = start; setTimeout(() => mine === start && done(), seconds * 1000); }) : tween(seconds, () => {})),
    async go(to) {
      const id = to === "home" ? null : to === "tasks" ? to : HOME[to];
      await travel(id ? (id as Pad) : "home", id, to === "tasks" || to === "home"); // a problem is looked at right after
    },
    async scan(p) {
      const at = target(p), wide = p === "sessions" ? 7.5 : p === "containers" ? 6 : 4.6;
      if (still) return; // it stays facing the visitor
      await face(at);
      const seconds = now.looks++ ? 0.6 : 0.9; // the first time it has to be understood
      for (let i = 0; i < 80; i++) {
        const turn = i * 0.36, late = (i / 80) * seconds * 0.7;
        emit("read", { from: time + late, life: 0.8, size: 0.42, path: (k, to) => to.set(at.x + Math.cos(turn + k * 3) * wide, at.y - 2.4 + k * 8, at.z + Math.sin(turn + k * 3) * wide) });
      }
      await tween(seconds, () => {});
      await face(null);
    },
    freeze(is, worried = false) {
      now.frozen = is;
      now.since = time;
      now.worried = worried;
      now.hold = null;
      now.held = 0;
      if (still) {
        shine(1);
        draw();
      }
      wake();
    },
    preview(ask, k) {
      now.hold = ask;
      now.held = k;
      if (still) draw();
      wake();
    },
    async act(ask) {
      now.hold = null;
      now.held = 0;
      if (ask === "shutdown") {
        now.dark = 1;
        now.wsl = false;
        const w = memory({ ...START, wsl: false, containers: false, idle: !now.closed });
        await face(target("ram"), 0.18);
        await tween(0.2, () => {});
        for (const c of containers) {
          if (!c.up) continue;
          burst("smoke", c.g.position.clone().add(islands.dev.position).add(new Vector3(0, 3, 0)), 10);
          c.up = false;
          await tween(0.14, () => {});
        }
        now.dark = 0;
        await slide(0.7, { memory: w });
        await relief();
        await face(null);
      } else if (ask === "stop") {
        for (const i of [0, 1, 2]) {
          await stopOne(i);
          await slide(0.22, { memory: now.memory - 0.2 / 3 });
        }
        await relief();
      } else if (ask === "close") {
        const w = now.memory - 0.2;
        now.closed = true;
        await Promise.all([
          slide(1, { memory: w }),
          ...windows.slice(0, 3).map(({ g, from: a, to: b }, i) =>
            tween(0.6 + i * 0.18, (k) => {
              g.position.lerpVectors(a, b, smooth(k)).y += Math.sin(k * Math.PI) * 1.5;
              g.scale.setScalar(1 - 0.48 * smooth(k));
            }),
          ),
        ]);
      } else {
        const last = windows[3].g, a = last.position.clone();
        await tween(0.35, (k) => last.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.16));
        burst("write", a.clone().add(islands.agents.position), 24);
        await travel("tasks", "tasks");
        const from = frog.position.clone().sub(islands.tasks.position).add(new Vector3(0, 4, 0));
        fresh.visible = true;
        await tween(0.7, (k) => {
          const e = smooth(k);
          fresh.position.lerpVectors(from, new Vector3(COLUMNS[0], row(2), FRONT), e).y += Math.sin(k * Math.PI) * 3;
          fresh.scale.setScalar(0.3 + 0.7 * back(k));
        });
        burst("write", spot("tasks", COLUMNS[0], row(2) + 1, FRONT), 24);
      }
    },
    async eat() {
      const next = [0, 2, 1, 5, 4, 3].map((i) => crates[i]).find(({ g }) => g.visible); // each one with nothing in front
      if (!next) return false;
      const { g } = next;
      const left = crates.filter((c) => c.g.visible).length - 1, full = disk(START), low = disk({ ...START, cache: false });
      now.hold = null;
      await lick(g.position.clone().add(islands.dev.position).add(new Vector3(0, 1, 0)), (at, k) => {
        g.position.copy(at).sub(islands.dev.position).add(new Vector3(0, -1 + k * 0.6, 0));
        g.scale.setScalar(1 - 0.6 * k);
        g.visible = k < 1;
      });
      await slide(0.2, { disk: low + ((full - low) * left) / crates.length });
      if (!left) {
        await face(null);
        // a burp
        await tween(0.35, (k) => {
          const s = Math.sin(k * Math.PI);
          now.gape = s * 0.7;
          frog.scale.set(1.25 - 0.06 * s, 1.25 + 0.22 * s, 1.25 - 0.06 * s);
        });
        burst("smoke", frog.position.clone().add(new Vector3(1, 5, 3)), 8);
        await relief();
      }
      return left > 0;
    },
    react: (how) =>
      tween(how === "no" ? 0.7 : how === "yes" ? 0.45 : 0.5, (k) => {
        const s = Math.sin(k * Math.PI);
        now.gape = how === "phew" ? s * 0.35 : 0;
        frog.rotation.y = 0.3 + (how === "no" ? Math.sin(k * Math.PI * 4) * 0.28 : 0);
        frog.scale.set(1.25 + 0.1 * s, 1.25 + (how === "yes" ? 0.16 : how === "no" ? -0.14 : -0.2) * s, 1.25 + 0.1 * s);
      }),
    talk(is) {
      now.talking = is;
      wake();
    },
    async pet() {
      if (still) return;
      const at = frog.position.clone();
      await Promise.all([
        tween(0.5, (k) => (frog.scale.y = 1.25 - 0.3 * Math.sin(k * Math.PI))),
        ...hearts.map((h, i) =>
          tween(1.1 + i * 0.18, (k) => {
            const late = Math.max(0, k * (1.1 + i * 0.18) - i * 0.18) / 1.1;
            h.visible = late > 0 && k < 1;
            h.position.set(at.x - 2.8 + i * 1.4, at.y + 6 + late * 4.5, at.z + 1.5 + Math.sin(late * 6 + i) * 0.4);
            h.rotation.y = 0.4;
            h.scale.setScalar(0.26 * Math.min(1, late * 6) * (1 - Math.max(0, late - 0.75) * 3));
          }),
        ),
      ]);
    },
    async cheer() {
      const at = ground(on);
      hopping = true;
      await tween(0.5, (k) => {
        const s = Math.sin(k * Math.PI);
        frog.position.copy(at).y += s * 3;
        frog.scale.set(1.25 - 0.08 * s, 1.25 + 0.16 * s, 1.25 - 0.08 * s);
      });
      hopping = false;
      await this.pet();
    },
    async look(at) {
      if (still) return;
      await face(at === "duck" ? duck.getWorldPosition(new Vector3()) : at === "robot" ? spot("agents", -4.6, 0, 1) : spot("tasks", 0, 0, -2.4), 0.22);
      if (at !== "board") await tween(0.35, (k) => (now[at === "duck" ? "quack" : "nod"] = Math.sin(k * Math.PI)));
      await tween(0.3, () => {});
      await face(null);
    },
    async snap() {
      if (!bug.visible) return;
      // it comes to the front first, where the tongue can be seen
      const a = bug.position.clone(), at = frog.position.clone().add(new Vector3(-4.6, 6.6, 4.8));
      now.caught = true;
      await tween(0.4, (k) => bug.position.lerpVectors(a, at, smooth(k)));
      await lick(at, (where, k) => {
        bug.position.copy(where);
        if (k === 1) now.bug = still ? 0 : Infinity;
      });
      now.caught = false;
      if (!still) now.bug = time + 9;
      await face(null);
    },
    hint(what) {
      now.hint = what;
    },
    dispose() {
      play(false);
      gone = true;
      start++;
      tweens = [];
      sized.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      for (const many of [dust, ...around.meshes]) {
        many.dispose();
        many.geometry.dispose();
        (many.material as MeshStandardMaterial).dispose();
      }
      sun.dispose();
      scene.traverse((o) => {
        if (o instanceof Mesh && !(o instanceof InstancedMesh)) {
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
