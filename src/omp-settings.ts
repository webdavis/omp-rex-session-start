import { millisecondsIn } from "./duration.ts";
import type { PluginSettingsStore } from "./plugin-settings-store.ts";
import { DEFAULT_STATUS_TEXTS, type StatusTexts } from "./status-texts.ts";

const FIVE_MINUTES = 300_000;
const PLUGIN = "@webdavis/omp-rex-session-start";
const ONE_MINUTE = 60_000;

export interface ResolvedSettings {
  sentVisibleMilliseconds: number;
  statusTexts: StatusTexts;
}

export class OmpSettings {
  constructor(private readonly store: PluginSettingsStore) {}

  async resolve(cwd: string): Promise<ResolvedSettings> {
    let stored: Record<string, unknown>;
    try {
      stored = await this.store.read(PLUGIN, cwd);
    } catch {
      return { sentVisibleMilliseconds: FIVE_MINUTES, statusTexts: DEFAULT_STATUS_TEXTS };
    }
    const milliseconds = millisecondsOf(stored.sentVisibleFor);
    return {
      sentVisibleMilliseconds: milliseconds !== undefined && milliseconds > 0 ? milliseconds : FIVE_MINUTES,
      statusTexts: {
        waiting: textOr(stored.waitingText, DEFAULT_STATUS_TEXTS.waiting),
        sent: textOr(stored.sentText, DEFAULT_STATUS_TEXTS.sent),
        failed: textOr(stored.failedText, DEFAULT_STATUS_TEXTS.failed),
      },
    };
  }
}

function textOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() !== "" ? value : fallback;
}

function millisecondsOf(stored: unknown): number | undefined {
  if (typeof stored === "number") return stored * ONE_MINUTE;
  return typeof stored === "string" ? millisecondsIn(stored) : undefined;
}
