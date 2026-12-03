import type { Clock } from "./clock.ts";
import { mayAskAgain } from "../domain/may-ask-again.ts";
import type { Rex } from "./rex.ts";
import type { RexAnswer } from "../domain/rex-answer.ts";

export class CachedRex implements Rex {
  private answer: RexAnswer | undefined;
  private answeredAt = 0;

  constructor(
    private readonly rex: Rex,
    private readonly clock: Clock,
  ) {}

  async ask(): Promise<RexAnswer> {
    if (!this.answer || mayAskAgain(this.answer, this.answeredAt, this.clock.now())) {
      this.answer = await this.rex.ask();
      this.answeredAt = this.clock.now();
    }
    return this.answer;
  }
}
