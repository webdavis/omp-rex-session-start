export type RexFailureReason = "timed out" | "rex not found" | "rex failed";

export type RexAnswer =
  { kind: "outside" } | { kind: "answer"; text: string } | { kind: "failure"; reason: RexFailureReason };

export interface Rex {
  ask(): Promise<RexAnswer>;
}
