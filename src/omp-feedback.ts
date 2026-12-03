import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { EXTENSION, wordingOf } from "./answer-wording.ts";
import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex-answer.ts";
import { statusChangeFor } from "./status-change.ts";
import { statusPiecesOf } from "./status-pieces.ts";
import type { StatusTexts } from "./status-texts.ts";
import type { CancelTimer, Timer } from "./timer.ts";

type FeedbackUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

export class OmpFeedback implements Feedback {
  private previous: Outcome | undefined;
  private cancelPendingHide: CancelTimer | undefined;
  private warned = false;

  constructor(
    private readonly currentUI: () => FeedbackUI,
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
    const { theme } = this.currentUI();
    const pieces = statusPiecesOf(outcome, this.texts).map(({ text, tone }) => theme.fg(tone, text));
    this.currentUI().setStatus(EXTENSION, pieces.join(" "));
    if (change.hideAfterMilliseconds !== undefined) {
      this.cancelPendingHide = this.timer.after(change.hideAfterMilliseconds, () =>
        this.currentUI().setStatus(EXTENSION, undefined),
      );
    }
  }

  warn(reason: RexFailureReason): void {
    if (this.warned) return;
    this.warned = true;
    this.currentUI().notify(wordingOf({ kind: "failure", reason }), "warning");
  }
}
