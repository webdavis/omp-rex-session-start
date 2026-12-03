import type { Feedback } from "../../src/session-start/feedback.ts";
import type { Outcome } from "../../src/session-start/outcome.ts";
import type { RexFailureReason } from "../../src/session-start/rex-answer.ts";

export class FeedbackSpy implements Feedback {
  messages: ({ status: Outcome } | { warn: RexFailureReason })[] = [];

  status(outcome: Outcome): void {
    this.messages.push({ status: outcome });
  }

  warn(reason: RexFailureReason): void {
    this.messages.push({ warn: reason });
  }
}
