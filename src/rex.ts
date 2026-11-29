export type RexFailureReason = "rex failed";

export type RexAnswer = { kind: "answer"; text: string } | { kind: "failure"; reason: RexFailureReason };

export interface Rex {
  ask(): Promise<RexAnswer>;
}
