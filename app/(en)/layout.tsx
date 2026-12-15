import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { RootShell } from "@/components/RootShell";
import { baseMetadata } from "@/lib/seo";

export const metadata: Metadata = baseMetadata;
export const viewport: Viewport = { themeColor: "#0c0e12", colorScheme: "dark" };

export default function Layout({ children }: { children: ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
