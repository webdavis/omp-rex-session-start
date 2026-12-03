import { expect, test } from "bun:test";
import { SessionStartNotice } from "../../../src/controllers/session-start-notice.ts";
import { EnvironmentStub } from "../../helpers/environment-stub.ts";
import { FeedbackSpy } from "../../helpers/feedback-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("shows that Rex's session-start text is waiting for the main agent's first prompt inside Rex", () => {
  const { sut, feedback } = makeSUT();

  sut.show(true);

  expect(feedback.messages).toEqual([{ status: "waiting" }]);
});

test("shows nothing outside Rex", () => {
  const { sut, feedback } = makeSUT({ inside: false });

  sut.show(true);

  expect(feedback.messages).toEqual([]);
});

test("shows nothing for a subagent", () => {
  const { sut, feedback } = makeSUT();

  sut.show(false);

  expect(feedback.messages).toEqual([]);
});

function makeSUT({ inside = true } = {}) {
  const environment = new EnvironmentStub(inside);
  const feedback = new FeedbackSpy();
  const sut = new SessionStartNotice(environment, feedback);
  trackForMemoryLeaks(sut, "SessionStartNotice");
  trackForMemoryLeaks(environment, "EnvironmentStub");
  trackForMemoryLeaks(feedback, "FeedbackSpy");
  return { sut, feedback };
}
