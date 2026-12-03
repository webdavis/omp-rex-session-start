import type { Environment } from "../../src/session-start/environment.ts";

export class EnvironmentStub implements Environment {
  constructor(
    private readonly inside: boolean,
    private readonly binDir: string | undefined = undefined,
  ) {}

  isInsideRex(): boolean {
    return this.inside;
  }

  rexBinDir(): string | undefined {
    return this.binDir;
  }
}
