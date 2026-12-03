import { expect, test } from "bun:test";
import { MainAgentBriefing } from "../../../src/session-start/main-agent-briefing.ts";
import type { RexAnswer } from "../../../src/session-start/rex-answer.ts";
import { FeedbackSpy } from "../../helpers/feedback-spy.ts";
import { RexSpy } from "../../helpers/rex-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const SESSION_START = "You're running in a Rex terminal.\n";
const SENT: RexAnswer = { kind: "answer", text: SESSION_START, agentsNameSessions: false };
const TIMED_OUT: RexAnswer = { kind: "failure", reason: "timed out" };
const OUTSIDE: RexAnswer = { kind: "outside" };

test("adds Rex's session-start text after the main agent's prompt", async () => {
  const { sut } = makeSUT(SENT);

  expect(await sut.promptFor(["You are omp."], true)).toStrictEqual(["You are omp.", SESSION_START]);
});

test("keeps a prompt another extension made a single string whole", async () => {
  const { sut } = makeSUT(SENT);

  expect(await sut.promptFor("You are omp.", true)).toStrictEqual(["You are omp.", SESSION_START]);
});

test("shows that Rex's session-start text was sent", async () => {
  const { sut, feedback } = makeSUT(SENT);

  await sut.promptFor(["You are omp."], true);

  expect(feedback.messages).toEqual([{ status: "sent" }]);
});

test("leaves the main agent's prompt unchanged when Rex fails", async () => {
  const { sut } = makeSUT(TIMED_OUT);

  expect(await sut.promptFor(["You are omp."], true)).toStrictEqual(["You are omp."]);
});

test("shows why Rex's session-start text wasn't sent", async () => {
  const { sut, feedback } = makeSUT(TIMED_OUT);

  await sut.promptFor(["You are omp."], true);

  expect(feedback.messages).toContainEqual({ status: "timed out" });
});

test("warns that Rex's session-start text couldn't be sent", async () => {
  const { sut, feedback } = makeSUT(TIMED_OUT);

  await sut.promptFor(["You are omp."], true);

  expect(feedback.messages).toContainEqual({ warn: "timed out" });
});

test("leaves a subagent's prompt unchanged", async () => {
  const { sut } = makeSUT(SENT);

  expect(await sut.promptFor(["You are a subagent."], false)).toStrictEqual(["You are a subagent."]);
});

test("doesn't ask Rex for a subagent", async () => {
  const { sut, rex } = makeSUT(SENT);

  await sut.promptFor(["You are a subagent."], false);

  expect(rex.asks).toBe(0);
});

test("leaves the main agent's prompt unchanged outside Rex", async () => {
  const { sut } = makeSUT(OUTSIDE);

  expect(await sut.promptFor(["You are omp."], true)).toStrictEqual(["You are omp."]);
});

test("reports nothing outside Rex", async () => {
  const { sut, feedback } = makeSUT(OUTSIDE);

  await sut.promptFor(["You are omp."], true);

  expect(feedback.messages).toEqual([]);
});

function makeSUT(answer: RexAnswer) {
  const rex = new RexSpy([answer]);
  const feedback = new FeedbackSpy();
  const sut = new MainAgentBriefing(rex, feedback);
  trackForMemoryLeaks(sut, "MainAgentBriefing");
  trackForMemoryLeaks(rex, "RexSpy");
  trackForMemoryLeaks(feedback, "FeedbackSpy");
  return { sut, rex, feedback };
}
