import type { Environment } from "./environment.ts";

export class ProcessEnvironment implements Environment {
  constructor(private readonly variables: Record<string, string | undefined>) {}

  isInsideRex(): boolean {
    return Boolean(this.variables.REX_BLOCK);
  }
}
