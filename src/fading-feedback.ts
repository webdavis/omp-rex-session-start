import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";
import type { StatusClearer } from "./status-clearer.ts";
import type { CancelTimer, Timer } from "./timer.ts";

export class FadingFeedback implements Feedback {
  constructor(
    private readonly feedback: Feedback,
    private readonly clearer: StatusClearer,
    private readonly timer: Timer,
    private readonly visibleMilliseconds: number,
  ) {}

  status(outcome: Outcome): void {
    this.feedback.status(outcome);
    if (outcome === "sent") this.timer.after(this.visibleMilliseconds, () => this.clearer.clear());
  }

  warn(reason: RexFailureReason): void {
    this.feedback.warn(reason);
  }
}
