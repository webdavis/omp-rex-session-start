import type { PluginSettingsStore } from "./plugin-settings-store.ts";
import type { Settings } from "./settings.ts";

const FIVE_MINUTES = 300_000;
const PLUGIN = "@webdavis/omp-rex-session-start";
const ONE_MINUTE = 60_000;

export class OmpSettings implements Settings {
  constructor(private readonly store: PluginSettingsStore) {}

  async sentVisibleMilliseconds(cwd: string): Promise<number> {
    const { sentVisibleFor } = await this.store.read(PLUGIN, cwd);
    return sentVisibleFor === undefined ? FIVE_MINUTES : (sentVisibleFor as number) * ONE_MINUTE;
  }
}
