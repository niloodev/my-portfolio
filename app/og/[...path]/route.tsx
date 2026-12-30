import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { content } from "@/lib/content";
import { scaleSvg } from "@/lib/brand";
import { OG_SIZE, ogImagePath } from "@/lib/seo";

// One Open Graph image per page and language, from the page's og_image_text. Built at build time.
export const dynamicParams = false;

const byPath = () => new Map(Object.values(content.pages).map((p) => [ogImagePath(p), p]));

export function generateStaticParams() {
  return [...byPath().keys()].map((p) => ({ path: p.replace(/^\/og\//, "").split("/") }));
}

const font = (file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", file));

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const page = byPath().get(`/og/${path.join("/")}`);
  if (!page) return new Response("Not found", { status: 404 });
  const [lead, ...rest] = (page.meta.og_image_text || page.h1).split(/\s+·\s+/);
  const [mono, monoBold] = await Promise.all([
    font("jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff"),
    font("jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff"),
  ]);
  // The brand name (NIL + the symbol for "oo"), pixel art at 4x.
  const brand = scaleSvg(content.marca["nome-tela"], 4);
  const [bw, bh] = brand.match(/width="(\d+)" height="(\d+)"/)!.slice(1).map(Number);
  // frog-ui tokens, as literals (the image is rendered outside the page's CSS).
  const c = { app: "#0c0e12", card: "#14171d", border: "#3a414d", green: "#4ee98a", strong: "#e8ecf1", body: "#9aa4b2", dim: "#8791a1" };
  const options = {
    ...OG_SIZE,
    fonts: [
      { name: "Mono", data: mono, weight: 400 as const, style: "normal" as const },
      { name: "Mono", data: monoBold, weight: 700 as const, style: "normal" as const },
    ],
  };
  // An article shows its cover, with its title over the foot of it. ImageResponse does not read WebP.
  if (page.cover) {
    const cover = await sharp(join(process.cwd(), "public", page.cover.src)).resize(OG_SIZE.width, OG_SIZE.height, { fit: "cover" }).png().toBuffer();
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: c.app, fontFamily: "Mono" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the page */}
          <img src={`data:image/png;base64,${cover.toString("base64")}`} width={OG_SIZE.width} height={OG_SIZE.height} alt="" style={{ position: "absolute", top: 0, left: 0 }} />
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, display: "flex", flexDirection: "column", gap: 18, padding: "28px 36px", background: c.card, border: `2px solid ${c.border}`, borderRadius: 12 }}>
            <span style={{ fontSize: lead.length > 60 ? 38 : 48, fontWeight: 700, color: c.strong, lineHeight: 1.15, textWrap: "balance" }}>{lead}</span>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the page */}
              <img src={`data:image/svg+xml;base64,${Buffer.from(brand).toString("base64")}`} width={bw} height={bh} alt="NILOO" />
              <span style={{ fontSize: 24, color: c.dim }}>{content.ui[page.lang].article}</span>
            </div>
          </div>
        </div>
      ),
      options,
    );
  }
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: c.app, padding: 56, fontFamily: "Mono" }}>
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, background: c.card, border: `2px solid ${c.border}`, borderRadius: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 28px", borderBottom: `2px solid ${c.border}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the page */}
            <img src={`data:image/svg+xml;base64,${Buffer.from(brand).toString("base64")}`} width={bw} height={bh} alt="NILOO" />
            <span style={{ fontSize: 24, color: c.dim }}>{`www.niloo.dev${page.slug === "/" ? "" : page.slug}`}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1, padding: "0 48px", gap: 22 }}>
            <span style={{ fontSize: lead.length > 40 ? 52 : 64, fontWeight: 700, color: c.strong, lineHeight: 1.15 }}>{lead}</span>
            {rest.map((line, i) => (
              <span key={i} style={{ fontSize: 34, color: i === 0 ? c.green : c.body, lineHeight: 1.3 }}>
                {line}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
    options,
  );
}
