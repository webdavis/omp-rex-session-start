import type { NamingPreference } from "../../src/controllers/naming-preference.ts";

export class NamingPreferenceStub implements NamingPreference {
  constructor(private readonly agentsName: boolean) {}

  async agentsNameSessions(): Promise<boolean> {
    return this.agentsName;
  }
}
