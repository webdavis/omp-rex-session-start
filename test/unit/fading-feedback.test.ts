import { expect, test } from "bun:test";
import { FadingFeedback } from "../../src/fading-feedback.ts";
import type { StatusClearer } from "../../src/status-clearer.ts";
import type { CancelTimer, Timer } from "../../src/timer.ts";
import { FeedbackSpy } from "../helpers/feedback-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const VISIBLE_MILLISECONDS = 300_000;

test("init does not message its collaborators", () => {
  const { feedback, clearer, timer } = makeSUT();

  expect([feedback.messages, clearer.messages, timer.messages]).toEqual([[], [], []]);
});

test("passes a status through", () => {
  const { sut, feedback } = makeSUT();

  sut.status("waiting");

  expect(feedback.messages).toEqual([{ status: "waiting" }]);
});

test("passes a warning through", () => {
  const { sut, feedback } = makeSUT();

  sut.warn("timed out");

  expect(feedback.messages).toEqual([{ warn: "timed out" }]);
});

test("clears a sent status after the visible time", () => {
  const { sut, clearer, timer } = makeSUT();

  sut.status("sent");
  timer.elapse();

  expect([timer.messages, clearer.messages]).toEqual([[{ after: VISIBLE_MILLISECONDS }], ["clear"]]);
});

test("shows nothing for a sent that follows a sent", () => {
  const { sut, feedback } = makeSUT();

  sut.status("sent");
  sut.status("sent");

  expect(feedback.messages).toEqual([{ status: "sent" }]);
});

test("shows a sent that follows a failure", () => {
  const { sut, feedback } = makeSUT();

  sut.status("sent");
  sut.status("timed out");
  sut.status("sent");

  expect(feedback.messages).toEqual([{ status: "sent" }, { status: "timed out" }, { status: "sent" }]);
});

test("cancels the pending clear when a failure follows a sent", () => {
  const { sut, timer } = makeSUT();

  sut.status("sent");
  sut.status("timed out");

  expect(timer.messages).toEqual([{ after: VISIBLE_MILLISECONDS }, "cancel"]);
});

class StatusClearerSpy implements StatusClearer {
  messages: string[] = [];

  clear(): void {
    this.messages.push("clear");
  }
}

class TimerSpy implements Timer {
  messages: ({ after: number } | "cancel")[] = [];
  private pending: (() => void) | undefined;

  after(milliseconds: number, run: () => void): CancelTimer {
    this.messages.push({ after: milliseconds });
    this.pending = run;
    return () => {
      this.messages.push("cancel");
      this.pending = undefined;
    };
  }

  elapse(): void {
    this.pending?.();
    this.pending = undefined;
  }
}

function makeSUT() {
  const feedback = new FeedbackSpy();
  const clearer = new StatusClearerSpy();
  const timer = new TimerSpy();
  const sut = new FadingFeedback(feedback, clearer, timer, VISIBLE_MILLISECONDS);
  trackForMemoryLeaks(sut, "FadingFeedback");
  trackForMemoryLeaks(feedback, "FeedbackSpy");
  trackForMemoryLeaks(clearer, "StatusClearerSpy");
  trackForMemoryLeaks(timer, "TimerSpy");
  return { sut, feedback, clearer, timer };
}
