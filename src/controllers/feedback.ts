import type { Outcome } from "../domain/outcome.ts";
import type { RexFailureReason } from "../domain/rex-answer.ts";

export interface Feedback {
  status(outcome: Outcome): void;
  warn(reason: RexFailureReason): void;
}
