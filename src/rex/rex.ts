import type { RexAnswer } from "./rex-answer.ts";

export interface Rex {
  ask(): Promise<RexAnswer>;
}
