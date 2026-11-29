export type CommandResult = { kind: "exited"; code: number; output: string } | { kind: "timed out" };

export interface CommandRunner {
  run(command: string, args: string[], timeoutMs: number): Promise<CommandResult>;
}
