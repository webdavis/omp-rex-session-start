import type { Rex } from "../../src/session-start/rex.ts";
import type { RexAnswer } from "../../src/session-start/rex-answer.ts";

export class RexSpy implements Rex {
  asks = 0;

  constructor(private readonly answers: RexAnswer[]) {}

  async ask(): Promise<RexAnswer> {
    const answer = this.answers[this.asks] ?? { kind: "outside" };
    this.asks += 1;
    return answer;
  }
}
