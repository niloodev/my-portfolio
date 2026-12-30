// The three kinds of post as pixel art: a lotus (article), a firefly (note) and a boat (what shipped). 3 screen pixels per
// pixel of art; the color is the kind's own (--kind, app/notes.css).
import type { PostKind } from "@/lib/notes";

const SIZE: Record<PostKind, [number, number]> = { article: [9, 7], note: [7, 7], ship: [11, 7] };
const ART: Record<PostKind, [className: string, path: string][]> = {
  article: [
    ["px-kind", "M4 0h1v1H4zM3 1h3v1H3zM1 2h7v1H1zM0 1h1v1H0zM8 1h1v1H8zM2 3h5v1H2z"],
    ["px-amber", "M4 2h1v1H4z"],
    ["px-leaf", "M1 4h7v1H1z"],
    ["px-leaf-dark", "M0 5h9v1H0zM1 6h7v1H1z"],
  ],
  note: [
    ["px-glow", "M3 0h1v7H3zM0 3h7v1H0zM2 2h3v3H2z"],
    ["px-kind", "M3 2h1v3H3zM2 3h3v1H2z"],
    ["px-light", "M3 3h1v1H3z"],
  ],
  ship: [
    ["px-kind", "M5 0h1v1H5zM4 1h2v1H4zM3 2h4v1H3zM2 3h6v1H2zM0 4h11v1H0z"],
    ["px-kind-dark", "M1 5h9v1H1zM2 6h7v1H2z"],
  ],
};

export function KindIcon({ kind }: { kind: PostKind }) {
  const [w, h] = SIZE[kind];
  return (
    <svg className="kind-icon" viewBox={`0 0 ${w} ${h}`} width={w * 3} height={h * 3} shapeRendering="crispEdges" aria-hidden="true">
      {ART[kind].map(([c, d]) => (
        <path key={d} className={c} d={d} />
      ))}
    </svg>
  );
}
