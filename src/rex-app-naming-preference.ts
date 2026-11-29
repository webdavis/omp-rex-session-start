import type { CommandRunner } from "./command-runner.ts";
import type { NamingPreference } from "./naming-preference.ts";

const READ_REX_APP_SESSION_NAMING = ["read", "com.superlogical.rex", "rex.agents.names-sessions"];

export class RexAppNamingPreference implements NamingPreference {
  constructor(private readonly runner: CommandRunner) {}

  async agentsNameSessions(): Promise<boolean> {
    await this.runner.run("defaults", READ_REX_APP_SESSION_NAMING, 0);
    return false;
  }
}
