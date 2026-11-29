export interface CommandRunner {
  run(command: string, args: string[], timeoutMs: number): Promise<void>;
}
