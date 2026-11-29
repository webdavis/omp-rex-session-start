import type { RexFailureReason } from "./rex.ts";

export type Outcome = "sent" | RexFailureReason;

export interface Feedback {
  status(outcome: Outcome): void;
  warn(reason: RexFailureReason): void;
}
