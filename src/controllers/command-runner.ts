import type { CommandResult } from "../domain/command-result.ts";

export interface CommandRunner {
  run(command: string, args: string[], timeoutMs: number): Promise<CommandResult>;
}
