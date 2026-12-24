// What makes devland.3d feel alive around the story: the bridges between the islands, the loose pieces of ground, the fish,
// and the small cubes that never stop (drops, fireflies, leaves, steam). All of it is a function of the time.
import { BoxGeometry, Color, type Group, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Vector3 } from "three";
import { hash } from "./blocks";
import type { IslandId, things } from "./things";

type Put = (id: IslandId, o: Group, x: number, y: number, z: number, turn?: number) => Group;
type Mote = { on: IslandId; color: string; at: (t: number, to: Vector3) => number };

const BRIDGES: [IslandId, number, number, IslandId, number, number][] = [
  ["dev", 11.7, 2.6, "tasks", -11.7, 2.6],
  ["agents", 11.7, 0.6, "swamp", -11.7, 0.6],
  ["dev", 0, 9.4, "agents", 0, -9.4],
  ["tasks", 4.8, 9.4, "swamp", 4.8, -9.4],
];
const ROCKS: [IslandId, number, number, number][] = [
  ["dev", -13.5, -3, 6], ["tasks", 12.6, -8, 5], ["tasks", 13, 2, -9],
  ["agents", -14, 1, -4], ["agents", 4, -8, 14], ["swamp", 12.6, -8, 4], ["swamp", 14.6, 1.5, -1],
];
const PLANKS = 7;
const FOAM = ["#e8f4ff", "#a9cffa", "#c9e3ff"];

export function nature(make: ReturnType<typeof things>, put: Put, islands: Record<IslandId, Group>, PIXEL: number) {
  const ghost = new Object3D();

  const rocks = ROCKS.map(([id, x, y, z], i) => ({ g: put(id, make.rock(id, i), x, y, z, i), y }));
  const fish = [0, 1].map(() => put("swamp", make.fish(), 0, -1.1, 0));

  const wood = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.95 }), BRIDGES.length * PLANKS * 5);
  wood.castShadow = wood.receiveShadow = true;
  for (let i = 0; i < wood.count; i++) wood.setColorAt(i, new Color(i % 5 === 0 ? ["#a67f51", "#9a7448", "#b08a5b"][(i / 5) % 3] : i % 5 < 3 ? "#6d4e33" : "#cdb88f"));
  const from = new Vector3(), to = new Vector3(), here = new Vector3(), next = new Vector3(), side = new Vector3(), a = new Vector3(), b = new Vector3();
  /** The bridges follow the islands, which float each at its own pace. */
  const hang = () => {
    let i = 0;
    const piece = (x: number, y: number, z: number) => {
      ghost.position.copy(a);
      ghost.lookAt(b);
      ghost.scale.set(x, y, z);
      ghost.updateMatrix();
      wood.setMatrixAt(i++, ghost.matrix);
    };
    const along = (k: number, at: Vector3) => {
      at.lerpVectors(from, to, k);
      at.y -= Math.sin(Math.min(1, k) * Math.PI) * 1.1;
    };
    for (const [one, x1, z1, other, x2, z2] of BRIDGES) {
      from.set(x1, 0.15, z1).add(islands[one].position);
      to.set(x2, 0.15, z2).add(islands[other].position);
      side.subVectors(to, from).setY(0).normalize();
      side.set(-side.z, 0, side.x);
      for (let n = 0; n < PLANKS; n++) {
        along(n / (PLANKS - 1), here);
        along((n + 1) / (PLANKS - 1), next);
        a.copy(here);
        b.copy(next).setY(here.y);
        piece(2.7, 0.3, 0.75);
        for (const s of [-1.2, 1.2]) {
          a.copy(here).addScaledVector(side, s).setY(here.y + 0.75);
          b.copy(next).addScaledVector(side, s).setY(here.y + 0.75);
          piece(0.3, 1.5, 0.3);
        }
        for (const s of [-1.2, 1.2]) {
          a.lerpVectors(here, next, 0.5).addScaledVector(side, s);
          b.copy(next).addScaledVector(side, s);
          a.y += 1.35;
          b.y += 1.35;
          const rope = n === PLANKS - 1 ? 0 : 0.14; // none after the last post
          piece(rope, rope, rope && here.distanceTo(next));
        }
      }
    }
    wood.instanceMatrix.needsUpdate = true;
  };

  const motes: Mote[] = [];
  const some = (count: number, on: IslandId, colors: string[], at: (i: number, r: (n: number) => number) => Mote["at"]) => {
    for (let i = 0; i < count; i++) motes.push({ on, color: colors[i % colors.length], at: at(i, (n) => hash(i + 1, n, on.length)) });
  };
  // drops that leave the two waterfalls
  some(26, "swamp", FOAM, (_i, r) => (t, p) => {
    const k = (t * (0.45 + r(1) * 0.2) + r(2)) % 1;
    p.set((-15.5 + r(3) * 15) * PIXEL, -0.7 + k * 1.2 - k * k * 21, (44 + k * (4 + r(4) * 9)) * PIXEL);
    return (0.22 + r(5) * 0.3) * (1 - k * 0.7);
  });
  some(12, "dev", FOAM, (_i, r) => (t, p) => {
    const k = (t * (0.5 + r(1) * 0.2) + r(2)) % 1;
    p.set((44 + k * (3 + r(4) * 7)) * PIXEL, -0.7 + k - k * k * 17, (-7.5 + r(3) * 7) * PIXEL);
    return (0.2 + r(5) * 0.22) * (1 - k * 0.7);
  });
  // fireflies over the pond
  some(12, "swamp", ["#f6ff9a", "#d9ff7a"], (i, r) => (t, p) => {
    const turn = i * 2.4 + Math.sin(t * (0.1 + r(1) * 0.1) + i) * 1.4, far = 7.4 + r(2) * 1.2; // around the frog, not through it
    p.set(Math.sin(turn) * far, 1.6 + r(3) * 4 + Math.sin(t * 0.9 + i) * 0.6, Math.cos(turn) * far);
    return 0.26 * Math.max(0, 0.35 + Math.sin(t * 2.2 + i * 1.9));
  });
  // leaves of the orange tree
  some(14, "tasks", ["#e6934a", "#c9702f", "#efa65a"], (i, r) => (t, p) => {
    const k = (t * (0.11 + r(1) * 0.05) + r(2)) % 1;
    p.set(-7.8 + (r(3) - 0.5) * 5 + k * 3.5 + Math.sin(t * 1.6 + i) * 0.7, 3.4 - k * 3.2, 5.4 + (r(4) - 0.5) * 5 + Math.cos(t * 1.3 + i) * 0.6);
    return 0.34 * Math.min(1, (1 - k) * 8, k * 8);
  });
  // steam of the coffee
  some(5, "dev", ["#f2f4f6"], (i) => (t, p) => {
    const k = (t * 0.3 + i / 5) % 1;
    p.set(-8.3 + Math.sin(k * 6 + i) * 0.35, 2.8 + k * 3, 5.9);
    return 0.42 * Math.sin(k * Math.PI);
  });
  // sparks of the crystals
  some(12, "agents", ["#93b8ff", "#7aa4ff", "#c4d8ff"], (i, r) => (t, p) => {
    const k = (t * (0.16 + r(1) * 0.1) + r(2)) % 1;
    p.set(-8.2 + (r(3) - 0.5) * 4 + Math.sin(t + i) * 0.3, 0.5 + k * 7, -5.2 + (r(4) - 0.5) * 4);
    return 0.28 * Math.sin(k * Math.PI);
  });
  const life = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ toneMapped: false }), motes.length);
  motes.forEach((m, i) => life.setColorAt(i, new Color(m.color)));
  wood.frustumCulled = life.frustumCulled = false;

  return {
    meshes: [wood, life],
    /** Everything at the moment `t`, after the islands moved. */
    move(t: number) {
      hang();
      make.falling.offset.y = (Math.floor(t * 44) % 32) / 32; // whole pixels, as the rest
      ghost.rotation.set(0, 0, 0);
      motes.forEach((m, i) => {
        const size = m.at(t, ghost.position);
        ghost.position.add(islands[m.on].position);
        ghost.scale.setScalar(size);
        ghost.updateMatrix();
        life.setMatrixAt(i, ghost.matrix);
      });
      life.instanceMatrix.needsUpdate = true;
      fish.forEach((g, i) => {
        const turn = t * 0.34 + i * 2.6; // between the lily pad and the shore
        g.position.set(Math.cos(turn) * 7.05, -0.95 + Math.sin(t * 1.7 + i) * 0.08, Math.sin(turn) * 7.05);
        g.rotation.y = -turn + Math.sin(t * 6) * 0.06;
      });
      rocks.forEach(({ g, y }, i) => (g.position.y = y + Math.sin(t * 0.7 + i * 1.3) * 0.5));
    },
  };
}
