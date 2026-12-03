import type { PluginSettingsStore } from "./plugin-settings-store.ts";
import { type ResolvedSettings, resolvedSettingsOf } from "../domain/resolved-settings.ts";

const PLUGIN = "@webdavis/omp-rex-session-start";

export class OmpSettings {
  constructor(private readonly store: PluginSettingsStore) {}

  async resolve(cwd: string): Promise<ResolvedSettings> {
    return resolvedSettingsOf(await this.store.read(PLUGIN, cwd).catch(() => ({})));
  }
}
