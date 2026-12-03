import { expect, test } from "bun:test";
import { sessionStartAnswerOf } from "../../../src/session-start/session-start-answer.ts";

test("answers with rex's session-start text and the session naming it was made with", () => {
  const answer = sessionStartAnswerOf({ kind: "exited", code: 0, output: "You're running in a Rex terminal.\n" }, true);

  expect(answer).toEqual({ kind: "answer", text: "You're running in a Rex terminal.\n", agentsNameSessions: true });
});

test("reports rex exiting with an error as rex failed", () => {
  expect(sessionStartAnswerOf({ kind: "exited", code: 1, output: "" }, false)).toEqual({
    kind: "failure",
    reason: "rex failed",
  });
});

test("reports an empty answer from rex as rex failed", () => {
  expect(sessionStartAnswerOf({ kind: "exited", code: 0, output: " \n" }, false)).toEqual({
    kind: "failure",
    reason: "rex failed",
  });
});

test("reports a missing rex as rex not found", () => {
  expect(sessionStartAnswerOf({ kind: "not found" }, false)).toEqual({ kind: "failure", reason: "rex not found" });
});

test("reports rex taking too long as timed out", () => {
  expect(sessionStartAnswerOf({ kind: "timed out" }, false)).toEqual({ kind: "failure", reason: "timed out" });
});

test("reports an error running rex as rex failed", () => {
  expect(sessionStartAnswerOf({ kind: "failed" }, false)).toEqual({ kind: "failure", reason: "rex failed" });
});
