import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";
import type { StatusClearer } from "./status-clearer.ts";
import type { StatusTexts } from "./status-texts.ts";

type FeedbackUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

const EXTENSION = "rex-session-start";

export class OmpFeedback implements Feedback, StatusClearer {
  constructor(
    private readonly currentUI: () => FeedbackUI,
    private readonly texts: StatusTexts,
  ) {}

  status(outcome: Outcome): void {
    this.currentUI().setStatus(EXTENSION, this.textOf(outcome));
  }

  clear(): void {
    this.currentUI().setStatus(EXTENSION, undefined);
  }

  warn(reason: RexFailureReason): void {
    this.currentUI().notify(`${EXTENSION}: couldn't send Rex's session-start text: ${reason}`, "warning");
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
