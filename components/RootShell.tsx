import "@niloodev/frog-ui/styles.css";
import "@/app/site.css";
import "@/app/desktop.css";
import "@/app/notes.css";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { fontVars } from "@/lib/fonts";
import { htmlLang, type Lang } from "@/lib/site";

/** The <html> of one language (each language segment is its own root layout, so lang is set on the server). */
export function RootShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={htmlLang(lang)} className={`frog-root ${fontVars}`} data-accent="green">
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
