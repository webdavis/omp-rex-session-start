import type { PluginSettingsStore } from "./plugin-settings-store.ts";
import type { Settings } from "./settings.ts";

const FIVE_MINUTES = 300_000;
const PLUGIN = "@webdavis/omp-rex-session-start";

export class OmpSettings implements Settings {
  constructor(private readonly store: PluginSettingsStore) {}

  async sentVisibleMilliseconds(cwd: string): Promise<number> {
    await this.store.read(PLUGIN, cwd);
    return FIVE_MINUTES;
  }
}
