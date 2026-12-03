import type { CommandResult } from "./command-runner.ts";
import type { RexAnswer } from "./rex-answer.ts";

export function sessionStartAnswerOf(result: CommandResult, agentsNameSessions: boolean): RexAnswer {
  if (result.kind === "exited" && result.code === 0 && result.output.trim()) {
    return { kind: "answer", text: result.output, agentsNameSessions };
  }
  if (result.kind === "not found") return { kind: "failure", reason: "rex not found" };
  if (result.kind === "timed out") return { kind: "failure", reason: "timed out" };
  return { kind: "failure", reason: "rex failed" };
}
