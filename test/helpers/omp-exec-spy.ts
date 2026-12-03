import type { ExecOptions, ExecResult } from "@oh-my-pi/pi-coding-agent";

export class OmpExecSpy {
  messages: { command: string; args: string[] }[] = [];
  timeouts: (number | undefined)[] = [];
  result: ExecResult = { stdout: "", stderr: "", code: 0, killed: false };
  error: Error | undefined;

  exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
    this.messages.push({ command, args });
    this.timeouts.push(options?.timeout);
    if (this.error) throw this.error;
    return this.result;
  };
}
