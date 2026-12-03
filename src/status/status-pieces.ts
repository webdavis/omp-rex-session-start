import type { Outcome } from "../session-start/outcome.ts";
import type { StatusTexts } from "./status-texts.ts";

export type Tone = "muted" | "success" | "error";

export interface StatusPiece {
  text: string;
  tone: Tone;
}

export function statusPiecesOf(outcome: Outcome, texts: StatusTexts): StatusPiece[] {
  if (outcome === "waiting") return [{ text: texts.waiting, tone: "muted" }];
  if (outcome === "sent") return labelMutedAndStateIn("success", texts.sent);
  return labelMutedAndStateIn("error", `${texts.failed} ${outcome}`);
}

function labelMutedAndStateIn(tone: Tone, text: string): StatusPiece[] {
  const space = text.indexOf(" ");
  if (space < 0) return [{ text, tone }];
  return [
    { text: text.slice(0, space), tone: "muted" },
    { text: text.slice(space + 1), tone },
  ];
}
