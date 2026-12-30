import type { NextConfig } from "next";

// The pages by address (never /mcp, *.md, /llms.txt, /og or the assets), for the terminal version below.
const PAGES = ["/", "/:page(pt|about|work|projects|notes)", "/pt/:page(about|work|projects|notes)", "/:kind(work|projects|notes)/:slug([a-z0-9-]+)", "/pt/:kind(work|projects|notes)/:slug([a-z0-9-]+)"];

// The tests of the blog run on a build with sample posts (scripts/build-fixtures.mjs), apart from the real one.
const fixtures = process.env.CONTENT === "fixtures";

const nextConfig: NextConfig = {
  ...(fixtures ? { distDir: ".next-fixtures", turbopack: { resolveAlias: { "@/content/content.json": "./content/content.fixtures.json" } } } : {}),
  // Two root layouts (app/(en) and app/(pt)/pt, one <html lang> each) need a global 404.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  // A screenshot has its capture date in the name, so its optimized copies can stay a month. Any other image that
  // changes needs a new name too.
  images: { minimumCacheTTL: 2678400, qualities: [75, 90] }, // 90: the pictures of an article
  // Markdown mirror of every page for agents (handoff-etapa2 §5): /about.md, /pt/work/x.md, /index.md.
  // bootstrap-architecture-atomic was renamed tadpole-kit (2026-12-16): old links and the Markdown mirror keep working.
  async redirects() {
    return ["", "/pt"].flatMap((locale) =>
      ["", ".md"].map((ext) => ({
        source: `${locale}/projects/bootstrap-architecture-atomic${ext}`,
        destination: `${locale}/projects/tadpole-kit${ext}`,
        permanent: true,
      })),
    );
  },
  async rewrites() {
    return {
      // `curl -L niloo.dev` gets the page as text for a terminal (lib/ansi.ts); browsers and crawlers never do.
      beforeFiles: PAGES.map((source) => ({
        source,
        destination: `/ansi${source === "/" ? "" : source.replace(/\([^)]*\)/g, "")}`,
        has: [{ type: "header" as const, key: "user-agent", value: "(?:curl|Wget|HTTPie)/.*" }],
      })),
      afterFiles: [{ source: "/:path(.+)\\.md", destination: "/md/:path" }],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Everything is served from this origin. Next's inline bootstrap scripts need 'unsafe-inline' without nonces
          // (static pages cannot carry per-request nonces); the rest stays closed.
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob:",
              "font-src 'self'",
              "connect-src 'self'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
            ].join("; "),
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
