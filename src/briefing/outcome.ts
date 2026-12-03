import type { RexFailureReason } from "../rex/rex-answer.ts";

export type Outcome = "waiting" | "sent" | RexFailureReason;
