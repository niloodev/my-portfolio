import { ImageResponse } from "next/og";

// The home-screen icon: the terminal prompt of the menu bar's mark, on the app surface.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0c0e12" }}>
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path d="M14 20l12 12-12 12" fill="none" stroke="#4ee98a" strokeWidth="6" strokeLinecap="square" />
          <path d="M32 46h18" stroke="#4ee98a" strokeWidth="6" />
        </svg>
      </div>
    ),
    size,
  );
}
