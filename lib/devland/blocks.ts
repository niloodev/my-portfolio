// Boxes painted pixel by pixel: every shape of devland.3d is made of them. One unit is one pixel of texture. All faces
// go to one small texture, so a shape is a mesh with two triangles per face.
import { BufferAttribute, BufferGeometry, Color, DataTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, NearestFilter, SRGBColorSpace } from "three";

export type Face = "px" | "nx" | "py" | "ny" | "pz" | "nz";
/** The color of a pixel of a face (u to the right, v upward), or null for a face that nobody sees. */
export type Paint = (face: Face, u: number, v: number, w: number, h: number) => string | null;

/** Always the same "random" number for the same place. */
export const hash = (x: number, y: number, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export const pick = (list: readonly string[], r: number) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
/** A surface of close shades. */
export const grain = (list: readonly string[], seed = 0): Paint => (f, u, v) => pick(list, hash(u + seed, v + seed * 2, f.charCodeAt(0) + f.charCodeAt(1)));
export const plain = (color: string): Paint => () => color;

const SIZE = 1024;

/** The texture that all shapes share. */
export class Atlas {
  private readonly data = new Uint8Array(SIZE * SIZE * 4);
  private readonly single = new Map<string, [number, number]>();
  private readonly rgb = new Map<string, [number, number, number]>();
  private x = 0;
  private y = 0;
  private row = 0;
  readonly texture = new DataTexture(this.data, SIZE, SIZE);
  constructor() {
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.magFilter = this.texture.minFilter = NearestFilter;
  }
  private bytes(color: string) {
    let c = this.rgb.get(color);
    if (!c) {
      const n = new Color(color).getHex(SRGBColorSpace);
      this.rgb.set(color, (c = [n >> 16, (n >> 8) & 255, n & 255]));
    }
    return c;
  }
  /** Paints a face and gives back its rectangle, or null when the face is not there. */
  paint(face: Face, w: number, h: number, paint: Paint): [number, number, number, number] | null {
    const first = paint(face, 0, 0, w, h);
    if (first === null) return null;
    const one = w * h === 1 ? this.single.get(first) : undefined;
    if (one) return [one[0], one[1], 1, 1];
    if (this.x + w > SIZE) {
      this.x = 0;
      this.y += this.row;
      this.row = 0;
    }
    if (this.y + h > SIZE) throw new Error("devland: the texture is full");
    for (let v = 0; v < h; v++)
      for (let u = 0; u < w; u++) this.data.set([...this.bytes(paint(face, u, v, w, h) ?? first), 255], ((this.y + v) * SIZE + this.x + u) * 4);
    const at: [number, number, number, number] = [this.x, this.y, w, h];
    if (w * h === 1) this.single.set(first, [this.x, this.y]);
    this.x += w;
    this.row = Math.max(this.row, h);
    this.texture.needsUpdate = true;
    return at;
  }
}

type Lists = { pos: number[]; nor: number[]; uv: number[] };

/** Boxes that become one mesh; the ones with `lit` ignore the light (screens, lamps). */
export class Sheet {
  private readonly solid: Lists = { pos: [], nor: [], uv: [] };
  private readonly lit: Lists = { pos: [], nor: [], uv: [] };
  constructor(private readonly atlas: Atlas) {}
  /** A box centered on x and z that stands on y. */
  box(cx: number, y: number, cz: number, w: number, h: number, d: number, paint: Paint, lit = false) {
    const x = cx - w / 2, z = cz - d / 2, to = lit ? this.lit : this.solid;
    const faces: [Face, number[], number, number, (u: number, v: number) => number[]][] = [
      ["pz", [0, 0, 1], w, h, (u, v) => [x + u, y + v, z + d]],
      ["nz", [0, 0, -1], w, h, (u, v) => [x + w - u, y + v, z]],
      ["px", [1, 0, 0], d, h, (u, v) => [x + w, y + v, z + d - u]],
      ["nx", [-1, 0, 0], d, h, (u, v) => [x, y + v, z + u]],
      ["py", [0, 1, 0], w, d, (u, v) => [x + u, y + h, z + d - v]],
      ["ny", [0, -1, 0], w, d, (u, v) => [x + u, y, z + v]],
    ];
    for (const [face, normal, fw, fh, at] of faces) {
      const tile = this.atlas.paint(face, Math.max(1, Math.round(fw)), Math.max(1, Math.round(fh)), paint);
      if (!tile) continue;
      const [tx, ty, tw, th] = tile;
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        to.pos.push(...at(u * fw, v * fh));
        to.nor.push(...normal);
        // a hair inside the face, or its border shows the pixel of the neighbor
        to.uv.push((tx + 0.04 + u * (tw - 0.08)) / SIZE, (ty + 0.04 + v * (th - 0.08)) / SIZE);
      }
    }
    return this;
  }
  mesh(opacity = 1): Group {
    const g = new Group();
    const add = ({ pos, nor, uv }: Lists, material: MeshStandardMaterial | MeshBasicMaterial, shadow: boolean) => {
      if (!pos.length) return;
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      geo.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
      geo.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
      const mesh = new Mesh(geo, material);
      mesh.castShadow = shadow && opacity === 1;
      mesh.receiveShadow = shadow;
      g.add(mesh);
    };
    const map = this.atlas.texture, clear = opacity < 1 ? { transparent: true, opacity } : {};
    add(this.solid, new MeshStandardMaterial({ map, roughness: opacity < 1 ? 0.25 : 0.95, ...clear }), true);
    add(this.lit, new MeshBasicMaterial({ map, toneMapped: false, ...clear }), false);
    return g;
  }
}
