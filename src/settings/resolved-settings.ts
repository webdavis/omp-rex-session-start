import { millisecondsIn } from "./duration.ts";
import { DEFAULT_STATUS_TEXTS, type StatusTexts } from "../status/status-texts.ts";

const FIVE_MINUTES = 300_000;

export interface ResolvedSettings {
  sentVisibleMilliseconds: number;
  statusTexts: StatusTexts;
}

export function resolvedSettingsOf(stored: Record<string, unknown>): ResolvedSettings {
  const milliseconds = millisecondsIn(stored.sentVisibleFor);
  return {
    sentVisibleMilliseconds: milliseconds !== undefined && milliseconds > 0 ? milliseconds : FIVE_MINUTES,
    statusTexts: {
      waiting: textOr(stored.waitingText, DEFAULT_STATUS_TEXTS.waiting),
      sent: textOr(stored.sentText, DEFAULT_STATUS_TEXTS.sent),
      failed: textOr(stored.failedText, DEFAULT_STATUS_TEXTS.failed),
    },
  };
}

function textOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() !== "" ? value : fallback;
}
