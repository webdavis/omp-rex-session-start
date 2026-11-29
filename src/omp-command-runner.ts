import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type { CommandRunner } from "./command-runner.ts";

export class OmpCommandRunner implements CommandRunner {
  constructor(private readonly exec: ExtensionAPI["exec"]) {}

  async run(command: string, args: string[], timeoutMs: number): Promise<void> {
    await this.exec(command, args, { timeout: timeoutMs });
  }
}
