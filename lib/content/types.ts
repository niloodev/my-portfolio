import type { AnsiText } from "@/lib/ansi";
import type { SceneData } from "@/lib/devland/text";
import type { Lang } from "@/lib/site";

export type Block =
  | { t: "p"; text: string }
  | { t: "h3"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "quote"; lines: string[] }
  | { t: "table"; head: string[]; rows: string[][] };

export type Section = { id: string; title: string; blocks: Block[] };

export type PageMeta = {
  slug: string;
  title: string;
  description: string;
  og_title?: string;
  og_description?: string;
  og_image_text?: string;
  schema_type?: string;
  about?: string;
  mentions?: string;
  code_repository?: string;
  programming_language?: string;
  operating_system?: string;
  license?: string;
  download_url?: string;
  same_as?: string;
  published?: string;
};

export type Page = {
  slug: string;
  lang: Lang;
  meta: PageMeta;
  h1: string;
  intro: Block[];
  sections: Section[];
  lastmod: string;
  /** The copy of the page as Markdown, without production notes. */
  md: string;
};

/** A localized string of the interface or of a visual. */
export type T = { en: string; pt: string };

export type FlowNode = { label: T; sub?: T; gate?: boolean; fork?: FlowNode[] };
export type ReportRow = { label: T; value: T; lit?: boolean };
type VisualBase = { at: string; file: string; source: string; part?: number; caption?: T };
export type Visual =
  | (VisualBase & { kind: "flow"; nodes: FlowNode[] })
  | (VisualBase & { kind: "report"; rows: ReportRow[] })
  | (VisualBase & { kind: "meters"; items: { label: T; value: number; max: number; text: T; lit?: boolean }[]; split?: SplitData })
  | (VisualBase & SplitData & { kind: "split"; rows?: ReportRow[] })
  | (VisualBase & { kind: "bars"; title: T; categories: T[]; values: number[] })
  | (VisualBase & { kind: "timeline" })
  | (VisualBase & SimData & { kind: "sim" })
  | (VisualBase & SceneData & { kind: "scene" });
/** onofre.exe: a scripted approval. The proposal waits for the visitor, who approves or rejects it. */
export type SimStatus = "proposed" | "approved" | "rejected" | "executing" | "done";
export type SimStep = { text: T; status?: SimStatus };
export type SimData = {
  /** Always on screen: this is a simulation. */
  note: T;
  hint: T;
  labels: Record<"log" | "states" | "run" | "approve" | "reject" | "again", T>;
  states: Record<SimStatus, T>;
  ask: T;
  steps: SimStep[];
  approve: SimStep[];
  reject: SimStep[];
  repeat: T;
};
export type SplitData = { label: T; parts: { label: T; value: number }[] };

export type Ui = Record<string, string> & { icons: Record<string, string> };

/** What agents read on /mcp: server instructions, tool descriptions and the strings of the answers. */
export type McpCopy = {
  instructions: string;
  tools: Record<string, { title: string; description: string }>;
  params: Record<"lang" | "slug" | "query" | "subject" | "message", string>;
} & Record<Lang, Record<"contact" | "notSent" | "openDraft" | "noResults" | "noPage" | "canonical" | "otherLang", string>>;

/** The brand from career-kb canais/marca: the symbol's 16 x 16 pixel grid and its generated SVGs (1 px per grid pixel). */
export type Marca = { simbolo: string[]; "simbolo-tela": string; "nome-tela": string };

export type Content = {
  marca: Marca;
  pages: Record<string, Page>;
  visuals: Record<string, Visual[]>;
  ui: Record<Lang, Ui>;
  mcp: McpCopy;
  ansi: Record<Lang, AnsiText>;
  llms: string;
};
