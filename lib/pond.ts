// The pond of the blog: pixel art of a swamp at dusk, drawn on a small canvas that the page shows larger, at a whole
// scale. A port of `Scene` in career-kb canais/marca/pixel-art/cena.js, where the style is written down (ESTUDO.md):
// if the two differ, that one is right. Every color is a frog-ui token or a mix of them.

export type Token = "sunk" | "strong" | "green" | "magenta" | "amber" | "cyan" | "azure";
export type Palette = Record<Token, string>;
export type Pad = { x: number; y: number; r: number; notch: number; flower?: boolean; bud?: "amber" | "cyan" };
export type Composition = {
  w: number;
  h: number;
  /** The row of the horizon. */
  hz: number;
  moon: [number, number, number];
  pads: Pad[];
  reeds: [number, number, number][];
  eyes: [number, number];
  stars: number;
  flies: number;
  seed: number;
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Whether the eyes (16 x 7, from their top left corner) are on open water: clear of the lily pads, the flowers and the reeds. */
export function isOpenWater(scene: Pick<Composition, "w" | "h" | "hz" | "pads" | "reeds">, [x, y]: [number, number]) {
  const { w, h, hz } = scene;
  if (x < 1 || x + 17 > w || y < hz + 2 || y + 7 > h) return false;
  const hits = (left: number, up: number, right: number, down: number) => x < right && x + 16 > left && y < down && y + 7 > up;
  return (
    !scene.pads.some((p) => hits(p.x - p.r - 1, p.y - Math.max(2, Math.round(p.r * 0.5)) - (p.flower || p.bud ? 5 : 1), p.x + p.r + 2, p.y + Math.max(2, Math.round(p.r * 0.5)) + 3)) &&
    !scene.reeds.some(([rx, base, height]) => hits(rx - 4, base - height - 8, rx + 6, base + 1))
  );
}
/** The open water closest to a place, or null when the pads leave none. */
export function openWater(scene: Pick<Composition, "w" | "h" | "hz" | "pads" | "reeds">, [x, y]: [number, number]): [number, number] | null {
  let best: [number, number] | null = null, far = Infinity;
  for (let v = scene.hz + 2; v + 7 <= scene.h; v++)
    for (let u = 1; u + 17 <= scene.w; u++) {
      const d = Math.hypot(u - x, (v - y) * 1.5);
      if (d < far && isOpenWater(scene, [u, v])) {
        best = [u, v];
        far = d;
      }
    }
  return best;
}

/** The pond beside the timeline, laid out for 134 x 110 and spread over the room it has. */
export function wide(w: number, h: number): Composition {
  // On a short screen the water starts lower, so the line under the name of the blog stays on the sky.
  const short = h < 90;
  const hz = Math.round(h * (short ? 0.68 : 0.545)), k = clamp(Math.min(w / 134, h / 110), 0.55, 1.6);
  const x = (v: number) => Math.round((v * w) / 134);
  const y = (v: number) => Math.round(hz + ((v - 60) / 50) * (h - hz));
  const pads: [number, number, number, number, Partial<Pad>?][] = [
    [38, 72, 6, 2.4], [72, 78, 11, -0.5, { flower: true }], [102, 88, 8, 1], [52, 98, 13, 0.6, { flower: true }],
    [114, 102, 6, -2, { bud: "amber" }], [90, 68, 4, 2], [18, 102, 7, 0, { bud: "cyan" }],
  ];
  const reeds = [[4, 76, 12], [9, 70, 8], [128, 72, 11], [122, 66, 7], [131, 100, 13], [3, 106, 10]];
  return {
    w, h, hz,
    // In a narrow window the name of the blog takes the top of the sky, so the moon is lower.
    moon: [x(106), Math.round(hz * (w < 100 ? 0.7 : 0.37)), Math.round(7 * k)],
    // And with less water there are fewer lily pads, or the eyes would have nowhere to come up.
    pads: (short ? [pads[1], pads[2], pads[6]] : pads).map(([px, py, r, notch, more]) => ({ x: x(px), y: y(py), r: Math.max(3, Math.round(r * k)), notch, ...more })),
    reeds: reeds.map(([rx, ry, rh]) => [x(rx), y(ry), Math.round(rh * k)]),
    eyes: [x(20), y(86)],
    stars: Math.round((w * hz) / 310), flies: 9, seed: 8,
  };
}

/** The small pond beside an article: one lily pad per section, in the order of the text, and the last one in flower. */
export function perSection(w: number, h: number, sections: number): Composition {
  const hz = Math.round(h * 0.38), water = h - hz;
  const rows = sections > 1 ? 2 : 1;
  const r = clamp(Math.floor((w * rows) / (sections * 2.7)), 3, 8);
  const pads = Array.from({ length: sections }, (_, i) => ({
    x: Math.round(r + 5 + ((w - 2 * r - 10) * (sections > 1 ? i / (sections - 1) : 0.5))),
    y: Math.round(hz + water * (i % 2 ? 0.56 : 0.24)),
    r, notch: i * 1.3, flower: i === sections - 1,
  }));
  return { w, h, hz, moon: [Math.round(w * 0.8), Math.round(hz * 0.42), 4], pads, reeds: [[3, hz + 8, 6], [w - 3, hz + 7, 7]], eyes: [2, hz + 8], stars: 10, flies: 3, seed: 6 };
}

export type Pond = { draw: () => void; tick: () => void; select: (pad: number) => void; touch: (x: number, y: number) => void; point: (at: [number, number] | null) => void };

/** `symbol` is the pixel grid of the brand: rows 5 to 7 are the eyes. `still`: one picture, nothing moves (reduced motion). */
export function createPond(canvas: HTMLCanvasElement, scene: Composition, color: Palette, symbol: string[], still: boolean, selected = -1): Pond | null {
  const maybe = canvas.getContext("2d");
  if (!maybe) return null;
  const screen = maybe;
  const { w: W, h: H, hz } = scene;
  canvas.width = W;
  canvas.height = H;
  const c = color;
  const mixed = new Map<string, string>();
  const mix = (a: string, b: string, t: number) => {
    const key = `${a}${b}${t}`;
    let out = mixed.get(key);
    if (!out) {
      const A = rgb(a), B = rgb(b);
      out = `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
      mixed.set(key, out);
    }
    return out;
  };
  let ctx = screen;
  const px = (x: number, y: number, w: number, h: number, fill: string, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  // What never moves is painted once: the sky and the water in 9 dithered bands, the moon, the woods and the horizon.
  const back = document.createElement("canvas");
  back.width = W;
  back.height = H;
  const band = (t: number, x: number, y: number) => {
    const f = t * 9, i = Math.floor(f), d = f - i;
    return (i + ((d > 0.5 && (x + y) % 2 === 0) || d > 0.82 ? 1 : 0)) / 9;
  };
  const top = mix(c.sunk, c.azure, 0.2), middle = mix(c.sunk, c.magenta, 0.36), low = mix(mix(c.magenta, c.amber, 0.55), c.sunk, 0.4);
  const near = mix(c.sunk, c.azure, 0.26), deep = mix(c.sunk, c.cyan, 0.07), woods = mix(c.sunk, c.azure, 0.1);
  const [mx, my, mr] = scene.moon;
  const backdrop = back.getContext("2d");
  if (!backdrop) return null;
  ctx = backdrop;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (y < hz) {
        const t = band(y / hz, x, y);
        px(x, y, 1, 1, t < 0.55 ? mix(top, middle, t / 0.55) : mix(middle, low, (t - 0.55) / 0.45));
      } else px(x, y, 1, 1, mix(near, deep, Math.min(1, band((y - hz) / (H - hz), x, y) * 1.15)));
    }
  for (let dy = -mr - 3; dy <= mr + 3; dy++)
    for (let dx = -mr - 3; dx <= mr + 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= mr) px(mx + dx, my + dy, 1, 1, mix(c.amber, c.strong, dx < -1 && dy < -1 && d < mr - 1 ? 0.75 : 0.5));
      else if (d <= mr + 3 && (dx + dy) % 2 === 0) px(mx + dx, my + dy, 1, 1, c.amber, 0.16);
    }
  px(mx + 2, my + 1, 2, 2, mix(c.amber, c.magenta, 0.25));
  px(mx - 2, my + 3, 1, 1, mix(c.amber, c.magenta, 0.25));
  for (let x = 0; x < W; x++) {
    const h = 3 + Math.round(2.2 * Math.sin(x / 9) + 1.6 * Math.sin(x / 3.7 + 1) + 1.2 * Math.sin(x / 1.9));
    px(x, hz - h, 1, h, woods);
    if (x % 7 === 3) px(x, hz - h - 2, 1, 2, woods);
  }
  px(0, hz, W, 1, mix(mix(c.magenta, c.amber, 0.5), c.sunk, 0.35));
  ctx = screen;

  const r = random(scene.seed);
  const stars = Array.from({ length: scene.stars }, () => [Math.floor(r() * W), Math.floor(r() * hz * 0.62), Math.floor(r() * 20)]).filter(([x, y]) => Math.hypot(x - mx, y - my) > mr + 4);
  const dashes = Array.from({ length: Math.round((W * (H - hz)) / 70) }, () => ({ x: Math.floor(r() * W), y: hz + 2 + Math.floor(r() * (H - hz - 3)), l: 2 + Math.floor(r() * 6), p: Math.floor(r() * 12) }));
  const flies = Array.from({ length: scene.flies }, () => ({ x: 8 + r() * (W - 16), y: hz * 0.45 + r() * H * 0.5, a: r() * 40, b: r() * 40 }));
  const rings: { x: number; y: number; t: number }[] = [];
  let time = 0, dive = 0, on = selected;
  let pointer: [number, number] | null = null;
  // The eyes only come up in open water, never through a lily pad.
  const beside = (p: Pad) => openWater(scene, [p.x - 8, p.y + Math.round(p.r * 0.5) + 3]);
  let eyes = scene.pads[selected] ? beside(scene.pads[selected]) : openWater(scene, scene.eyes);

  function pad(p: Pad, lit: boolean) {
    const rx = p.r, ry = Math.max(2, Math.round(p.r * 0.5));
    const fill = lit ? c.green : mix(c.sunk, c.green, 0.44), rim = lit ? mix(c.green, c.sunk, 0.4) : mix(c.sunk, c.green, 0.26), shine = lit ? mix(c.green, c.strong, 0.5) : mix(c.sunk, c.green, 0.66);
    const each = (paint: (dx: number, dy: number, d: number) => void) => {
      for (let dy = -ry; dy <= ry; dy++)
        for (let dx = -rx; dx <= rx; dx++) {
          const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
          if (d <= 1) paint(dx, dy, d);
        }
    };
    each((dx, dy) => px(p.x + dx, p.y + dy + 2, 1, 1, c.sunk, 0.35));
    each((dx, dy, d) => {
      const turn = Math.atan2(dy / ry, dx / rx) - p.notch;
      if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.22 && d > 0.1) return; // the slice every lily pad has
      px(p.x + dx, p.y + dy, 1, 1, d > 0.74 ? rim : d > 0.2 && d < 0.45 && dx < 0 && dy < 0 && rx > 4 ? shine : fill);
    });
    if (p.flower) {
      const x = p.x + 1, y = p.y - 1, light = mix(c.magenta, c.strong, 0.5);
      px(x, y - 4, 1, 1, light);
      px(x - 1, y - 3, 3, 1, light);
      px(x - 3, y - 2, 7, 1, c.magenta);
      px(x - 2, y - 1, 5, 1, c.magenta);
      px(x - 1, y, 3, 1, mix(c.magenta, c.sunk, 0.35));
      px(x, y - 2, 1, 1, c.amber);
      px(x - 3, y - 3, 1, 1, c.magenta);
      px(x + 3, y - 3, 1, 1, c.magenta);
    }
    if (p.bud) {
      px(p.x, p.y - 3, 1, 3, rim);
      px(p.x - 1, p.y - 5, 3, 2, c[p.bud]);
    }
  }
  function reed(x: number, base: number, h: number) {
    const stem = mix(c.sunk, c.green, 0.4);
    px(x, base - h, 1, h, stem);
    px(x - 1, base - h - 6, 3, 6, mix(mix(c.amber, c.magenta, 0.3), c.sunk, 0.45));
    px(x, base - h - 8, 1, 2, stem);
    for (let i = 0; i < 5; i++) px(x + 1 + i, base - 6 - i * 2, 1, 2, stem);
    for (let i = 0; i < 4; i++) px(x - 1 - i, base - 4 - i * 2, 1, 2, mix(c.sunk, c.green, 0.3));
  }
  function ring(x: number, y: number, radius: number, fill: string, alpha: number) {
    if (alpha <= 0) return;
    for (let t = 0; t < Math.PI * 2; t += 0.6 / radius) {
      const at = y + Math.sin(t) * radius * 0.5;
      if (at > hz) px(x + Math.cos(t) * radius, at, 1, 1, fill, alpha);
    }
  }

  function draw() {
    ctx.globalAlpha = 1;
    ctx.drawImage(back, 0, 0);
    for (const [x, y, p] of stars) px(x, y, 1, 1, c.strong, (time + p) % 20 < 3 ? 0.25 : 0.8);
    for (const d of dashes)
      if ((time + d.p) % 12 < 8) {
        const far = (d.y - hz) / (H - hz) < 0.3; // near the horizon the water has the color of the sky
        px((d.x + ((time + d.p) >> 3)) % W, d.y, d.l, 1, far ? c.magenta : c.cyan, far ? 0.3 : 0.16);
      }
    for (let y = hz + 1; y < Math.min(H, hz + 26); y++)
      if ((y + (time >> 2)) % 3) px(mx - (2 + ((y * 7 + (time >> 1)) % 5)) / 2 + (((y * 13 + time) >> 2) % 3) - 1, y, 2 + ((y * 7 + (time >> 1)) % 5), 1, c.amber, 0.55 * (1 - (y - hz) / 26));
    for (const [x, base, h] of scene.reeds) reed(x, base, h);
    for (let i = rings.length - 1; i >= 0; i--) {
      const age = time - rings[i].t;
      if (age > 18) {
        rings.splice(i, 1);
        continue;
      }
      ring(rings[i].x, rings[i].y, 2 + age * 1.3, c.strong, 0.6 - age * 0.035);
      if (age > 4) ring(rings[i].x, rings[i].y, 2 + (age - 4) * 1.3, c.cyan, 0.4 - age * 0.025);
    }
    scene.pads.map((p, i) => ({ p, i })).sort((a, b) => a.p.y - b.p.y).forEach(({ p, i }) => pad(p, i === on));
    if (eyes && time >= dive) {
      const [x, y] = eyes;
      if (!still && time % 47 > 44) {
        px(x + 3, y + 2, 3, 1, mix(c.green, c.sunk, 0.4));
        px(x + 10, y + 2, 3, 1, mix(c.green, c.sunk, 0.4));
      } else for (let row = 5; row <= 7; row++) for (let col = 0; col < 16; col++) if (symbol[row]?.[col] === "G") px(x + col, y + row - 5, 1, 1, c.green);
      px(x + 1, y + 4, 14, 1, c.strong, 0.25);
      px(x - 2, y + 6, 5, 1, c.cyan, 0.25);
      px(x + 12, y + 6, 6, 1, c.cyan, 0.25);
    }
    for (const f of flies) {
      let x = f.x + Math.sin((time + f.a) / 9) * 5, y = f.y + Math.cos((time + f.b) / 11) * 3;
      if (pointer) {
        x += (pointer[0] - x) * 0.12;
        y += (pointer[1] - y) * 0.12;
      }
      if (!still && (time + f.a) % 26 >= 17) continue;
      px(x - 1, y, 3, 1, c.amber, 0.28);
      px(x, y - 1, 1, 3, c.amber, 0.28);
      px(x, y, 1, 1, mix(c.amber, c.strong, 0.4));
    }
  }

  return {
    draw,
    tick() {
      time++;
      draw();
    },
    select(i) {
      if (i === on || !scene.pads[i]) return;
      on = i;
      eyes = beside(scene.pads[i]);
      if (!still) rings.push({ x: scene.pads[i].x, y: scene.pads[i].y, t: time });
      draw();
    },
    /** A tap on the water makes waves; a tap on the eyes sends them under, to come up somewhere else. */
    touch(x, y) {
      if (still || y <= hz) return;
      rings.push({ x, y, t: time });
      if (eyes && time >= dive && Math.abs(x - eyes[0] - 8) < 14 && Math.abs(y - eyes[1]) < 10) {
        rings.push({ x: eyes[0] + 8, y: eyes[1] + 3, t: time });
        dive = time + 8;
        eyes = openWater(scene, [Math.floor(Math.random() * W), Math.floor(hz + Math.random() * (H - hz))]);
      }
    },
    point(at) {
      pointer = at;
    },
  };
}
