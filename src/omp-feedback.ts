import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";

type FeedbackUI = Pick<ExtensionUIContext, "setStatus" | "notify">;

const EXTENSION = "rex-session-start";

function textOf(outcome: Outcome): string {
  if (outcome === "waiting") return "rex → 1st prompt";
  if (outcome === "sent") return `${EXTENSION}: ✓ sent`;
  return `${EXTENSION}: ✗ ${outcome}`;
}

export class OmpFeedback implements Feedback {
  constructor(private readonly currentUI: () => FeedbackUI) {}

  status(outcome: Outcome): void {
    this.currentUI().setStatus(EXTENSION, textOf(outcome));
  }

  warn(reason: RexFailureReason): void {
    this.currentUI().notify(`${EXTENSION}: couldn't send Rex's session-start text: ${reason}`, "warning");
  }
}
