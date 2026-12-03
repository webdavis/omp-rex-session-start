import { millisecondsIn } from "./duration.ts";
import type { PluginSettingsStore } from "./plugin-settings-store.ts";
import type { Settings } from "./settings.ts";
import { DEFAULT_STATUS_TEXTS, type StatusTexts } from "./status-texts.ts";

const FIVE_MINUTES = 300_000;
const PLUGIN = "@webdavis/omp-rex-session-start";
const ONE_MINUTE = 60_000;

export interface ResolvedSettings {
  sentVisibleMilliseconds: number;
  statusTexts: StatusTexts;
}

export class OmpSettings implements Settings {
  constructor(private readonly store: PluginSettingsStore) {}

  async resolve(cwd: string): Promise<ResolvedSettings> {
    return {
      sentVisibleMilliseconds: await this.sentVisibleMilliseconds(cwd),
      statusTexts: await this.statusTexts(cwd),
    };
  }

  async sentVisibleMilliseconds(cwd: string): Promise<number> {
    try {
      const { sentVisibleFor } = await this.store.read(PLUGIN, cwd);
      const milliseconds = millisecondsOf(sentVisibleFor);
      return milliseconds !== undefined && milliseconds > 0 ? milliseconds : FIVE_MINUTES;
    } catch {
      return FIVE_MINUTES;
    }
  }

  async statusTexts(cwd: string): Promise<StatusTexts> {
    try {
      const stored = await this.store.read(PLUGIN, cwd);
      return {
        waiting: textOr(stored.waitingText, DEFAULT_STATUS_TEXTS.waiting),
        sent: textOr(stored.sentText, DEFAULT_STATUS_TEXTS.sent),
        failed: textOr(stored.failedText, DEFAULT_STATUS_TEXTS.failed),
      };
    } catch {
      return DEFAULT_STATUS_TEXTS;
    }
  }
}

function textOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() !== "" ? value : fallback;
}

function millisecondsOf(stored: unknown): number | undefined {
  if (typeof stored === "number") return stored * ONE_MINUTE;
  return typeof stored === "string" ? millisecondsIn(stored) : undefined;
}
