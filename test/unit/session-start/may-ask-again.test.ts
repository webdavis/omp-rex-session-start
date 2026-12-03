import { expect, test } from "bun:test";
import { mayAskAgain } from "../../../src/session-start/may-ask-again.ts";
import type { RexAnswer } from "../../../src/session-start/rex-answer.ts";

const SESSION_START: RexAnswer = {
  kind: "answer",
  text: "You're running in a Rex terminal.\n",
  agentsNameSessions: false,
};
const TIMED_OUT: RexAnswer = { kind: "failure", reason: "timed out" };
const ONE_MINUTE_MS = 60_000;

test("keeps rex's answer", () => {
  expect(mayAskAgain(SESSION_START, 0, ONE_MINUTE_MS * 10)).toBe(false);
});

test("asks rex again a minute after it failed", () => {
  expect(mayAskAgain(TIMED_OUT, 1_000, 1_000 + ONE_MINUTE_MS)).toBe(true);
});

test("doesn't ask rex again for a minute after it failed", () => {
  expect(mayAskAgain(TIMED_OUT, 1_000, 1_000 + ONE_MINUTE_MS - 1)).toBe(false);
});
