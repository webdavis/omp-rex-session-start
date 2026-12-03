import type { RexAnswer } from "../domain/rex-answer.ts";

export interface Rex {
  ask(): Promise<RexAnswer>;
}
