import { ImageResponse } from "next/og";
import { content } from "@/lib/content";
import { symbolCells } from "@/lib/brand";

// The home-screen icon: the brand symbol (career-kb canais/marca) at 10x on the dark tile, 20 px of room on each side.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const k = 10;
  const offset = (180 - 16 * k) / 2;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#14171d" }}>
        {symbolCells(content.marca.simbolo).map(({ x, y }) => (
          <div key={`${x}-${y}`} style={{ position: "absolute", left: offset + x * k, top: offset + y * k, width: k, height: k, background: "#4ee98a" }} />
        ))}
      </div>
    ),
    size,
  );
}
