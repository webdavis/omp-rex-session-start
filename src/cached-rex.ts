import type { Clock } from "./clock.ts";
import type { Rex } from "./rex.ts";
import type { RexAnswer } from "./rex-answer.ts";

const RETRY_AFTER_FAILURE_MS = 60_000;

export class CachedRex implements Rex {
  private answer: RexAnswer | undefined;
  private answeredAt = 0;

  constructor(
    private readonly rex: Rex,
    private readonly clock: Clock,
  ) {}

  async ask(): Promise<RexAnswer> {
    if (!this.answer || this.failureHasExpired()) {
      this.answer = await this.rex.ask();
      this.answeredAt = this.clock.now();
    }
    return this.answer;
  }

  private failureHasExpired(): boolean {
    return this.answer?.kind === "failure" && this.clock.now() - this.answeredAt >= RETRY_AFTER_FAILURE_MS;
  }
}
