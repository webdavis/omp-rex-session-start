export type CommandResult =
  { kind: "exited"; code: number; output: string } | { kind: "timed out" } | { kind: "not found" } | { kind: "failed" };

export interface CommandRunner {
  run(command: string, args: string[], timeoutMs: number): Promise<CommandResult>;
}
