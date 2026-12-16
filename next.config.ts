import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Two root layouts (app/(en) and app/(pt)/pt, one <html lang> each) need a global 404.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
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
    return [{ source: "/:path(.+)\\.md", destination: "/md/:path" }];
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
