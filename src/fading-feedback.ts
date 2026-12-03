import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";
import type { StatusClearer } from "./status-clearer.ts";
import type { CancelTimer, Timer } from "./timer.ts";

export class FadingFeedback implements Feedback {
  private sentIsKnown = false;
  private cancelPendingClear: CancelTimer | undefined;

  constructor(
    private readonly feedback: Feedback,
    private readonly clearer: StatusClearer,
    private readonly timer: Timer,
    private readonly visibleMilliseconds: number,
  ) {}

  status(outcome: Outcome): void {
    if (outcome === "sent" && this.sentIsKnown) return;
    this.cancelPendingClear?.();
    this.cancelPendingClear = undefined;
    this.feedback.status(outcome);
    this.sentIsKnown = outcome === "sent";
    if (this.sentIsKnown) this.clearAfterTheVisibleTime();
  }

  private clearAfterTheVisibleTime(): void {
    this.cancelPendingClear = this.timer.after(this.visibleMilliseconds, () => this.clearer.clear());
  }

  warn(reason: RexFailureReason): void {
    this.feedback.warn(reason);
  }
}
