import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";
import type { StatusTexts } from "./status-texts.ts";
import type { CancelTimer, Timer } from "./timer.ts";

type FeedbackUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

const EXTENSION = "rex-session-start";

export class OmpFeedback implements Feedback {
  private sentIsKnown = false;
  private cancelPendingHide: CancelTimer | undefined;
  private warned = false;

  constructor(
    private readonly currentUI: () => FeedbackUI,
    private readonly texts: StatusTexts,
    private readonly timer: Timer,
    private readonly visibleMilliseconds: number,
  ) {}

  status(outcome: Outcome): void {
    if (outcome === "sent" && this.sentIsKnown) return;
    this.cancelPendingHide?.();
    this.cancelPendingHide = undefined;
    this.currentUI().setStatus(EXTENSION, this.textOf(outcome));
    this.sentIsKnown = outcome === "sent";
    if (this.sentIsKnown) this.hideAfterTheVisibleTime();
  }

  warn(reason: RexFailureReason): void {
    if (this.warned) return;
    this.warned = true;
    this.currentUI().notify(`${EXTENSION}: couldn't send Rex's session-start text: ${reason}`, "warning");
  }

  private hideAfterTheVisibleTime(): void {
    this.cancelPendingHide = this.timer.after(this.visibleMilliseconds, () =>
      this.currentUI().setStatus(EXTENSION, undefined),
    );
  }

  private textOf(outcome: Outcome): string {
    if (outcome === "waiting") return this.currentUI().theme.fg("muted", this.texts.waiting);
    if (outcome === "sent") return this.labelMutedAndStateIn("success", this.texts.sent);
    return this.labelMutedAndStateIn("error", `${this.texts.failed} ${outcome}`);
  }

  private labelMutedAndStateIn(color: string, text: string): string {
    const { theme } = this.currentUI();
    const space = text.indexOf(" ");
    if (space < 0) return theme.fg(color, text);
    return `${theme.fg("muted", text.slice(0, space))} ${theme.fg(color, text.slice(space + 1))}`;
  }
}
