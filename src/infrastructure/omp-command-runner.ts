import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { CommandResult } from "../domain/command-result.ts";
import type { CommandRunner } from "../controllers/command-runner.ts";

export class OmpCommandRunner implements CommandRunner {
  constructor(private readonly exec: ExtensionAPI["exec"]) {}

  async run(command: string, args: string[], timeoutMs: number): Promise<CommandResult> {
    try {
      const result = await this.exec(command, args, { timeout: timeoutMs });
      if (result.killed) return { kind: "timed out" };
      return { kind: "exited", code: result.code, output: result.stdout };
    } catch (error) {
      const notFound = error instanceof Error && "code" in error && error.code === "ENOENT";
      return notFound ? { kind: "not found" } : { kind: "failed" };
    }
  }
}
