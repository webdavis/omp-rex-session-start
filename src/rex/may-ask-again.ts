import type { RexAnswer } from "./rex-answer.ts";

const RETRY_AFTER_FAILURE_MS = 60_000;

export function mayAskAgain(answer: RexAnswer, answeredAt: number, now: number): boolean {
  return answer.kind === "failure" && now - answeredAt >= RETRY_AFTER_FAILURE_MS;
}
