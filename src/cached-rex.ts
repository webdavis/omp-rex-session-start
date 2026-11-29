import type { Clock } from "./clock.ts";
import type { Rex, RexAnswer } from "./rex.ts";

export class CachedRex implements Rex {
  constructor(
    private readonly rex: Rex,
    private readonly clock: Clock,
  ) {}

  ask(): Promise<RexAnswer> {
    return this.rex.ask();
  }
}
