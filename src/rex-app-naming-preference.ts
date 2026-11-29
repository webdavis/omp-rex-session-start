import type { CommandRunner } from "./command-runner.ts";
import type { NamingPreference } from "./naming-preference.ts";

const READ_REX_APP_SESSION_NAMING = ["read", "com.superlogical.rex", "rex.agents.names-sessions"];
const READ_TIMEOUT_MS = 1000;

export class RexAppNamingPreference implements NamingPreference {
  constructor(private readonly runner: CommandRunner) {}

  async agentsNameSessions(): Promise<boolean> {
    await this.runner.run("defaults", READ_REX_APP_SESSION_NAMING, READ_TIMEOUT_MS);
    return false;
  }
}
