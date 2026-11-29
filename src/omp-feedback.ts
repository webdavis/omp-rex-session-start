import type { ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import type { Feedback, Outcome } from "./feedback.ts";
import type { RexFailureReason } from "./rex.ts";

type FeedbackUI = Pick<ExtensionUIContext, "setStatus" | "notify">;

const EXTENSION = "rex-session-start";

function stateOf(outcome: Outcome): string {
  if (outcome === "waiting") return "waiting for the first prompt…";
  if (outcome === "sent") return "✓ sent";
  return `✗ ${outcome}`;
}

export class OmpFeedback implements Feedback {
  constructor(private readonly currentUI: () => FeedbackUI) {}

  status(outcome: Outcome): void {
    this.currentUI().setStatus(EXTENSION, `${EXTENSION}: ${stateOf(outcome)}`);
  }

  warn(reason: RexFailureReason): void {
    this.currentUI().notify(`${EXTENSION}: couldn't send Rex's session-start text: ${reason}`, "warning");
  }
}
