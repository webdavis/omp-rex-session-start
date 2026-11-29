import type { Clock } from "./clock.ts";
import type { Rex, RexAnswer } from "./rex.ts";

export class CachedRex implements Rex {
  private answer: RexAnswer | undefined;

  constructor(
    private readonly rex: Rex,
    private readonly clock: Clock,
  ) {}

  async ask(): Promise<RexAnswer> {
    this.answer ??= await this.rex.ask();
    return this.answer;
  }
}
