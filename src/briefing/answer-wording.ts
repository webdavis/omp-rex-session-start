import type { RexAnswer } from "../rex/rex-answer.ts";

export const EXTENSION = "rex-session-start";

export function wordingOf(answer: RexAnswer): string {
  if (answer.kind === "outside") return `${EXTENSION}: omp isn't running in a Rex pane, so nothing was sent`;
  if (answer.kind === "failure") return `${EXTENSION}: couldn't send Rex's session-start text: ${answer.reason}`;
  return `${EXTENSION}: sent Rex's session-start text:\n\n${answer.text}`;
}
