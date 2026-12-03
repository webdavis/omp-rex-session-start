import type { CommandResult } from "../../src/session-start/command-result.ts";
import type { CommandRunner } from "../../src/session-start/command-runner.ts";

export class CommandRunnerSpy implements CommandRunner {
  messages: { command: string; args: string[] }[] = [];
  timeouts: number[] = [];
  result: CommandResult = { kind: "exited", code: 0, output: "" };

  async run(command: string, args: string[], timeoutMs: number): Promise<CommandResult> {
    this.messages.push({ command, args });
    this.timeouts.push(timeoutMs);
    return this.result;
  }
}
