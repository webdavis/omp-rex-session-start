import type { CommandRunner } from "./command-runner.ts";
import type { Environment } from "./environment.ts";
import type { NamingPreference } from "./naming-preference.ts";
import type { Rex } from "./rex.ts";
import type { RexAnswer } from "./rex-answer.ts";

const SESSION_START_FOR_OMP = ["__internal", "session-start", "--agent", "omp"];
const REX_TIMEOUT_MS = 1000;

export class CommandRex implements Rex {
  constructor(
    private readonly runner: CommandRunner,
    private readonly environment: Environment,
    private readonly naming: NamingPreference,
  ) {}

  async ask(): Promise<RexAnswer> {
    if (!this.environment.isInsideRex()) return { kind: "outside" };
    const binDir = this.environment.rexBinDir();
    const rex = binDir ? `${binDir}/rex` : "rex";
    const agentsNameSessions = await this.naming.agentsNameSessions();
    const result = await this.runner.run(
      rex,
      [...SESSION_START_FOR_OMP, `--feature-session-naming=${agentsNameSessions}`],
      REX_TIMEOUT_MS,
    );
    if (result.kind === "exited" && result.code === 0 && result.output.trim()) {
      return { kind: "answer", text: result.output, agentsNameSessions };
    }
    if (result.kind === "not found") return { kind: "failure", reason: "rex not found" };
    if (result.kind === "timed out") return { kind: "failure", reason: "timed out" };
    return { kind: "failure", reason: "rex failed" };
  }
}
