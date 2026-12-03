import type { RexFailureReason } from "./rex-answer.ts";

export type Outcome = "waiting" | "sent" | RexFailureReason;

export interface Feedback {
  status(outcome: Outcome): void;
  warn(reason: RexFailureReason): void;
}
