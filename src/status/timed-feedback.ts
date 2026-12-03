import { wordingOf } from "../session-start/answer-wording.ts";
import type { Feedback } from "../session-start/feedback.ts";
import type { Outcome } from "../session-start/outcome.ts";
import type { RexFailureReason } from "../session-start/rex-answer.ts";
import { statusChangeFor } from "./status-change.ts";
import { statusPiecesOf } from "./status-pieces.ts";
import type { StatusSurface } from "./status-surface.ts";
import type { StatusTexts } from "./status-texts.ts";
import type { CancelTimer, Timer } from "./timer.ts";

export class TimedFeedback implements Feedback {
  private previous: Outcome | undefined;
  private cancelPendingHide: CancelTimer | undefined;
  private warned = false;

  constructor(
    private readonly surface: StatusSurface,
    private readonly texts: StatusTexts,
    private readonly timer: Timer,
    private readonly visibleMilliseconds: number,
  ) {}

  status(outcome: Outcome): void {
    const change = statusChangeFor(outcome, this.previous, this.visibleMilliseconds);
    this.previous = outcome;
    if (change.kind === "ignore") return;
    this.cancelPendingHide?.();
    this.cancelPendingHide = undefined;
    this.surface.show(statusPiecesOf(outcome, this.texts));
    if (change.hideAfterMilliseconds !== undefined) {
      this.cancelPendingHide = this.timer.after(change.hideAfterMilliseconds, () => this.surface.clear());
    }
  }

  warn(reason: RexFailureReason): void {
    if (this.warned) return;
    this.warned = true;
    this.surface.warn(wordingOf({ kind: "failure", reason }));
  }
}
