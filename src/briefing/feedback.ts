import type { Outcome } from "./outcome.ts";
import type { RexFailureReason } from "../rex/rex-answer.ts";

export interface Feedback {
  status(outcome: Outcome): void;
  warn(reason: RexFailureReason): void;
}
