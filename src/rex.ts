export type RexAnswer = { kind: "answer"; text: string };

export interface Rex {
  ask(): Promise<RexAnswer>;
}
