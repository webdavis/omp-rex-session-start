import { expect, test } from "bun:test";
import type { Feedback, Outcome } from "../../src/feedback.ts";
import type { RexFailureReason } from "../../src/rex.ts";
import { WarnOnceFeedback } from "../../src/warn-once-feedback.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("passes a status through", () => {
  const { sut, feedback } = makeSUT();

  sut.status("sent");

  expect(feedback.messages).toEqual([{ status: "sent" }]);
});

test("passes the first warning through", () => {
  const { sut, feedback } = makeSUT();

  sut.warn("timed out");

  expect(feedback.messages).toEqual([{ warn: "timed out" }]);
});

test("drops warnings after the first", () => {
  const { sut, feedback } = makeSUT();

  sut.warn("timed out");
  sut.warn("rex failed");

  expect(feedback.messages).toEqual([{ warn: "timed out" }]);
});

test("still passes status updates through after a warning", () => {
  const { sut, feedback } = makeSUT();

  sut.warn("timed out");
  sut.status("timed out");

  expect(feedback.messages).toEqual([{ warn: "timed out" }, { status: "timed out" }]);
});

class FeedbackSpy implements Feedback {
  messages: ({ status: Outcome } | { warn: RexFailureReason })[] = [];

  status(outcome: Outcome): void {
    this.messages.push({ status: outcome });
  }

  warn(reason: RexFailureReason): void {
    this.messages.push({ warn: reason });
  }
}

function makeSUT() {
  const feedback = new FeedbackSpy();
  const sut = new WarnOnceFeedback(feedback);
  trackForMemoryLeaks(sut, "WarnOnceFeedback");
  trackForMemoryLeaks(feedback, "FeedbackSpy");
  return { sut, feedback };
}
