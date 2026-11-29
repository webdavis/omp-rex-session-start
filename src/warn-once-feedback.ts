import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";

export class WarnOnceFeedback implements Feedback {
  private warned = false;

  constructor(private readonly feedback: Feedback) {}

  status(outcome: Outcome): void {
    this.feedback.status(outcome);
  }

  warn(reason: RexFailureReason): void {
    if (this.warned) return;
    this.warned = true;
    this.feedback.warn(reason);
  }
}
