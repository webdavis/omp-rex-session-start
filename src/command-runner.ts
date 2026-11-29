export type CommandResult = { kind: "exited"; code: number; output: string };

export interface CommandRunner {
  run(command: string, args: string[], timeoutMs: number): Promise<CommandResult>;
}
