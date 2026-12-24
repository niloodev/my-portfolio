// The words of devland.3d.
import type { Localized } from "@/lib/content/language";
import type { SECRETS } from "./place";
import type { Words } from "./play";
import type { IslandId } from "./things";
import type { Problem, Request } from "./story";

export type CardText = Record<"title" | "effect" | "yes" | "no" | "command", string>;
export type SceneText = {
  lead: string;
  /** Before anything is downloaded. */
  ask: Omit<CardText, "command">;
  labels: Record<"picture" | "open" | "loading" | "refused" | "failed" | "anyway" | "withYes" | "canvas" | "feed" | "armed" | "flag" | "again", string>;
  names: Record<IslandId, string>;
  chips: Record<Problem, string>;
  secrets: Record<(typeof SECRETS)[number], string>;
  cards: Record<Request, CardText>;
  words: Words;
};
/** `to` is the section that the last request opens. */
export type SceneData = Localized<SceneText> & { to: string };
