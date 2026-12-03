import type { CommandRunner } from "../session-start/command-runner.ts";
import type { NamingPreference } from "../session-start/naming-preference.ts";

const READ_REX_APP_SESSION_NAMING = ["read", "com.superlogical.rex", "rex.agents.names-sessions"];
const READ_TIMEOUT_MS = 1000;

export class RexAppNamingPreference implements NamingPreference {
  constructor(private readonly runner: CommandRunner) {}

  async agentsNameSessions(): Promise<boolean> {
    const setting = await this.runner.run("defaults", READ_REX_APP_SESSION_NAMING, READ_TIMEOUT_MS);
    return setting.kind === "exited" && setting.output.trim() === "1";
  }
}
