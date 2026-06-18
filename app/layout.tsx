import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, VT323, Silkscreen } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/content";
import { BackgroundFX } from "@/components/effects/BackgroundFX";
import { Experience } from "@/components/effects/Experience";
import { Frog } from "@/components/effects/Frog";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const vt323 = VT323({
  variable: "--font-vt323",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const description =
  "Ezequiel Nilo (niloo, niloodev) is a fullstack software developer in São Paulo, Brazil, building scalable systems, micro-frontends and cross-platform mobile apps with React, Next.js, Flutter, Node.js and Spring Boot.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Ezequiel Nilo, Fullstack Software Developer",
    template: "%s | Ezequiel Nilo",
  },
  description,
  applicationName: "niloo.dev",
  authors: [{ name: SITE.name, url: SITE.github }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: [
    "Ezequiel Nilo",
    "niloo",
    "niloodev",
    "nilo",
    "nilodev",
    "niloo dev",
    "fullstack developer",
    "full stack developer",
    "software engineer",
    "software developer",
    "tech lead",
    "frontend developer",
    "backend developer",
    "mobile developer",
    "web developer",
    "micro-frontends",
    "Single-SPA",
    "module federation",
    "distributed systems",
    "scalable systems",
    "clean architecture",
    "React",
    "React Native",
    "Next.js",
    "Vue",
    "Nuxt",
    "Angular",
    "Svelte",
    "Redux",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "NestJS",
    "Spring Boot",
    "Java",
    "Python",
    "C#",
    "PHP",
    "Dart",
    "Flutter",
    "GraphQL",
    "REST API",
    "Tailwind CSS",
    "Material UI",
    "Styled Components",
    "WordPress",
    "PostgreSQL",
    "MongoDB",
    "MySQL",
    "Redis",
    "DynamoDB",
    "Firebase",
    "AWS",
    "GCP",
    "Docker",
    "Kubernetes",
    "EKS",
    "Dynatrace",
    "CI/CD",
    "AI engineering",
    "AI developer",
    "MCP",
    "Model Context Protocol",
    "MCP servers",
    "MCP server development",
    "JSON-RPC 2.0",
    "LLM tooling",
    "AI agents",
    "agentic workflows",
    "Claude",
    "Anthropic",
    "Claude Code",
    "Cursor",
    "GitHub Copilot",
    "Gemini",
    "AI integration",
    "tool calling",
    "Unity",
    "Colyseus",
    "WebSockets",
    "Electron",
    "Tauri",
    "game development",
    "São Paulo",
    "Brodowski",
    "Brazil",
    "portfolio",
  ],
  alternates: {
    canonical: "/",
    languages: { en: "/", "pt-BR": "/" },
  },
  category: "technology",
  openGraph: {
    type: "website",
    url: SITE.url,
    siteName: "niloo.dev",
    title: "Ezequiel Nilo, Fullstack Software Developer",
    description,
    locale: "en_US",
    alternateLocale: ["pt_BR"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ezequiel Nilo, Fullstack Software Developer",
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0f13",
  width: "device-width",
  initialScale: 1,
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  alternateName: ["niloo", "niloodev", "nilo", "nilodev"],
  url: SITE.url,
  email: SITE.email,
  jobTitle: "Fullstack Software Developer",
  description,
  sameAs: [SITE.github, SITE.linkedin],
  address: {
    "@type": "PostalAddress",
    addressLocality: "São Paulo",
    addressCountry: "BR",
  },
  nationality: "Brazilian",
  knowsLanguage: ["pt-BR", "en", "es"],
  knowsAbout: [
    "Software Engineering",
    "Fullstack Development",
    "Scalable Systems",
    "Distributed Systems",
    "Clean Architecture",
    "Micro-Frontends",
    "Single-SPA",
    "Module Federation",
    "React",
    "React Native",
    "Next.js",
    "Vue",
    "Nuxt",
    "Angular",
    "Svelte",
    "Redux",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "NestJS",
    "Spring Boot",
    "Java",
    "Python",
    "C#",
    "PHP",
    "Dart",
    "Flutter",
    "GraphQL",
    "REST APIs",
    "Tailwind CSS",
    "Material UI",
    "Styled Components",
    "WordPress",
    "PostgreSQL",
    "MongoDB",
    "MySQL",
    "Redis",
    "DynamoDB",
    "Firebase",
    "AWS",
    "GCP",
    "Docker",
    "Kubernetes",
    "Amazon EKS",
    "Dynatrace",
    "CI/CD",
    "AI Engineering",
    "Model Context Protocol (MCP)",
    "MCP Server Development",
    "JSON-RPC 2.0",
    "LLM Tooling",
    "AI Agents",
    "Agentic Workflows",
    "AI Integration",
    "Tool Calling",
    "Claude",
    "Cursor",
    "GitHub Copilot",
    "Gemini",
    "Unity",
    "Colyseus",
    "WebSockets",
    "Electron",
    "Tauri",
    "Game Development",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "niloo.dev",
  url: SITE.url,
  author: { "@type": "Person", name: SITE.name },
  inLanguage: ["en", "pt-BR"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-lang="en"
      className={`${jetbrains.variable} ${vt323.variable} ${silkscreen.variable}`}
    >
      <Analytics />
      <SpeedInsights />
      <body className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <noscript>
          <style>{`.reveal,.hero-anim{opacity:1!important;animation:none!important}`}</style>
        </noscript>
        <BackgroundFX />
        <Frog />
        <div className="scanlines" aria-hidden="true" />
        <div className="vignette" aria-hidden="true" />
        {children}
        <Experience />
      </body>
    </html>
  );
}
