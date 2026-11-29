import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";

export class WarnOnceFeedback implements Feedback {
  constructor(private readonly feedback: Feedback) {}

  status(outcome: Outcome): void {
    this.feedback.status(outcome);
  }

  warn(reason: RexFailureReason): void {
    this.feedback.warn(reason);
  }
}
