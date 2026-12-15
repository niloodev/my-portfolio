import localFont from "next/font/local";

// The frog-ui fonts, self-hosted and preloaded by next/font (the package's own files, Latin covers PT).
// The root element points --frog-font-* at these variables (frog-ui HANDBOOK, "Next.js").
export const mono = localFont({
  src: "../node_modules/@niloodev/frog-ui/dist/fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
});

export const pixel = localFont({
  src: "../node_modules/@niloodev/frog-ui/dist/fonts/vt323-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-pixel",
  display: "swap",
});

export const label = localFont({
  src: [
    { path: "../node_modules/@niloodev/frog-ui/dist/fonts/silkscreen-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@niloodev/frog-ui/dist/fonts/silkscreen-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-label",
  display: "swap",
});

export const fontVars = `${mono.variable} ${pixel.variable} ${label.variable}`;
