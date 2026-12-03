import type { Environment } from "../controllers/environment.ts";

export class ProcessEnvironment implements Environment {
  constructor(private readonly variables: Record<string, string | undefined>) {}

  isInsideRex(): boolean {
    return Boolean(this.variables.REX_BLOCK);
  }

  rexBinDir(): string | undefined {
    return this.variables.REX_BIN_DIR;
  }
}
