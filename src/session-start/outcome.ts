import type { RexFailureReason } from "./rex-answer.ts";

export type Outcome = "waiting" | "sent" | RexFailureReason;
