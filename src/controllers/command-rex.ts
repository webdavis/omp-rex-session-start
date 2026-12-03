import type { CommandRunner } from "./command-runner.ts";
import type { Environment } from "./environment.ts";
import type { NamingPreference } from "./naming-preference.ts";
import type { Rex } from "./rex.ts";
import type { RexAnswer } from "../domain/rex-answer.ts";
import { sessionStartAnswerOf } from "../domain/session-start-answer.ts";
import { sessionStartCommandFor } from "../domain/session-start-command.ts";

const REX_TIMEOUT_MS = 1000;

export class CommandRex implements Rex {
  constructor(
    private readonly runner: CommandRunner,
    private readonly environment: Environment,
    private readonly naming: NamingPreference,
  ) {}

  async ask(): Promise<RexAnswer> {
    if (!this.environment.isInsideRex()) return { kind: "outside" };
    const agentsNameSessions = await this.naming.agentsNameSessions();
    const { command, args } = sessionStartCommandFor(this.environment.rexBinDir(), agentsNameSessions);
    return sessionStartAnswerOf(await this.runner.run(command, args, REX_TIMEOUT_MS), agentsNameSessions);
  }
}
