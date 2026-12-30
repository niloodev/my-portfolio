import type { AnsiText } from "@/lib/ansi";
import type { SceneData } from "@/lib/devland/text";
import type { SimData } from "@/lib/onofre/text";
import type { Lang } from "@/lib/site";

export type Block =
  | { t: "p"; text: string }
  | { t: "h3"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "quote"; lines: string[]; /** A sentence of the article itself, set apart (> ! in the copy). */ pull?: true }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "code"; lang: string; file?: string; text: string }
  | ({ t: "figure"; caption: string } & Picture);
export type Picture = { src: string; alt: string; width: number; height: number };
/** The cover of an article. `art`: pixel art of the brand kit, shown at a whole scale and never compressed again. */
export type Cover = Picture & { art?: true };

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
  // Articles of the blog.
  updated?: string;
  /** One line that sums the article up: under its title and on its card. */
  dek?: string;
  /** EN slug of the project that the article is about. */
  project?: string;
  tags?: string;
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
  /** Articles of the blog: the picture at the top, and the size of the text. */
  cover?: Cover;
  reading?: { words: number; minutes: number };
};

/** A short post of the blog (_data/stream.json): a note, or a version of a project that came out. */
export type StreamItem = { id: string; date: string; text: T } & ({ kind: "note" } | { kind: "ship"; project: string; version: string });

/** A localized string of the interface or of a visual. */
export type T = { en: string; pt: string };

export type FlowNode = { label: T; sub?: T; gate?: boolean; fork?: FlowNode[] };
export type ReportRow = { label: T; value: T; lit?: boolean };
/** A line of a recorded terminal session. The text is what the tool printed, so it has no translation. */
export type SessionLine = { kind: "command" | "output" | "dim" | "success"; text: string };
/** A file on the ladder of context. `step`: how far in it is (two files read together share one). `cap`: the most lines it may have (none for the code itself). `lit`: the one read first. */
export type Rung = { step: number; when: T; label: T; sub: T; cap?: number; lit?: boolean };
/** Files of a project that get the same action in an upgrade. `lit`: where a person decides. */
export type PlanRow = { action: string; count: number; files?: string[]; text: T; lit?: boolean };
/** A folder (with `children`, or one that stays closed) or a file, as an editor lists them. `layer`: the folder is a layer of the architecture. */
export type TreeNode = { name: string; layer?: true; note?: T; children?: TreeNode[] };
/** Something asked of the agent, and the files of the tree it would change. `more`: what it also touches and the tree does not show. `open`: real code of one of them, from line `from`, with the lines that would change (`mark`, from 0). */
export type Ask = { text: T; files: string[]; more?: T; open: { file: string; from: number; code: string[]; mark: number[] } };
/** A step of a stage in the lane of who does it. `fan`: what happens at the same time inside it. */
export type LaneStep = { who: 0 | 1; label: T; sub?: T; fan?: T[]; gate?: boolean };
type VisualBase = { at: string; file: string; source: string; part?: number; caption?: T };
export type Visual =
  | (VisualBase & { kind: "flow"; nodes: FlowNode[] })
  | (VisualBase & { kind: "report"; rows: ReportRow[] })
  | (VisualBase & { kind: "meters"; items: { label: T; value: number; max: number; text: T; lit?: boolean }[]; split?: SplitData })
  | (VisualBase & SplitData & { kind: "split"; rows?: ReportRow[] })
  | (VisualBase & { kind: "bars"; title: T; categories: T[]; values: number[] })
  | (VisualBase & { kind: "timeline" })
  | (VisualBase & { kind: "session"; version: string; captured: string; lines: SessionLine[] })
  | (VisualBase & { kind: "ladder"; unit: T; rungs: Rung[] })
  | (VisualBase & { kind: "tree"; tree: TreeNode[]; asksTitle: T; /** What the lit lines of the open file are. */ marked: T; asks: Ask[] })
  | (VisualBase & { kind: "lanes"; lanes: [T, T]; steps: LaneStep[] })
  | (VisualBase & { kind: "article" })
  | (VisualBase & { kind: "plan"; lead: T; rows: PlanRow[] })
  | (VisualBase & SimData & { kind: "sim" })
  | (VisualBase & SceneData & { kind: "scene" });
export type SplitData = { label: T; parts: { label: T; value: number }[] };

export type Ui = Record<string, string> & { icons: Record<string, string> };

/** The real screenshots of a project, in order (the first is its cover, unless `cover` names another). `src` is one file or one per language, `clip` the formats of a short video. */
export type PrintData = { id: string; src: T; width: number; height: number; clip?: string[]; alt: T; caption: T; note?: T };
export type ProjectPrints = { version: string; captured: string; cover?: { id: string; from?: "bottom" }; prints: PrintData[] };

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
  stream: StreamItem[];
  visuals: Record<string, Visual[]>;
  /** By EN slug of the project. */
  prints: Record<string, ProjectPrints>;
  ui: Record<Lang, Ui>;
  mcp: McpCopy;
  ansi: Record<Lang, AnsiText>;
  llms: string;
};
