import { expect, test } from "bun:test";
import type { StatusPiece } from "../../../src/domain/status-pieces.ts";
import { DEFAULT_STATUS_TEXTS } from "../../../src/domain/status-texts.ts";
import { TimedFeedback } from "../../../src/controllers/timed-feedback.ts";
import { StatusSurfaceSpy } from "../../helpers/status-surface-spy.ts";
import { TimerSpy } from "../../helpers/timer-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const VISIBLE_MILLISECONDS = 300_000;
const SENT: { show: StatusPiece[] } = {
  show: [
    { text: "rex", tone: "muted" },
    { text: "✓ armed", tone: "success" },
  ],
};
const TIMED_OUT: { show: StatusPiece[] } = {
  show: [
    { text: "rex", tone: "muted" },
    { text: "✗ timed out", tone: "error" },
  ],
};
const HIDDEN = "clear" as const;
const WARNED = { warn: "rex-session-start: couldn't send Rex's session-start text: timed out" };

test("init does not message its collaborators", () => {
  const { surface, timer } = makeSUT();

  expect([surface.messages, timer.messages]).toEqual([[], []]);
});

test("shows that Rex's session-start text was sent", () => {
  const { sut, surface } = makeSUT();

  sut.status("sent");

  expect(surface.messages).toEqual([SENT]);
});

test("shows that Rex's session-start text is waiting for the first prompt", () => {
  const { sut, surface } = makeSUT();

  sut.status("waiting");

  expect(surface.messages).toEqual([{ show: [{ text: "rex → 1st prompt", tone: "muted" }] }]);
});

test("shows why Rex's session-start text wasn't sent", () => {
  const { sut, surface } = makeSUT();

  sut.status("timed out");

  expect(surface.messages).toEqual([TIMED_OUT]);
});

test("warns that Rex's session-start text couldn't be sent, with the reason", () => {
  const { sut, surface } = makeSUT();

  sut.warn("timed out");

  expect(surface.messages).toEqual([WARNED]);
});

test("hides a sent status after the visible time", () => {
  const { sut, surface, timer } = makeSUT();

  sut.status("sent");
  timer.elapse();

  expect([timer.messages, surface.messages]).toEqual([[{ after: VISIBLE_MILLISECONDS }], [SENT, HIDDEN]]);
});

test("shows nothing for a sent that follows a sent", () => {
  const { sut, surface } = makeSUT();

  sut.status("sent");
  sut.status("sent");

  expect(surface.messages).toEqual([SENT]);
});

test("shows a sent that follows a failure", () => {
  const { sut, surface } = makeSUT();

  sut.status("sent");
  sut.status("timed out");
  sut.status("sent");

  expect(surface.messages).toEqual([SENT, TIMED_OUT, SENT]);
});

test("cancels the pending hide when a failure follows a sent", () => {
  const { sut, timer } = makeSUT();

  sut.status("sent");
  sut.status("timed out");

  expect(timer.messages).toEqual([{ after: VISIBLE_MILLISECONDS }, "cancel"]);
});

test("drops warnings after the first", () => {
  const { sut, surface } = makeSUT();

  sut.warn("timed out");
  sut.warn("rex failed");

  expect(surface.messages).toEqual([WARNED]);
});

test("still shows a status after a warning", () => {
  const { sut, surface } = makeSUT();

  sut.warn("timed out");
  sut.status("timed out");

  expect(surface.messages).toEqual([WARNED, TIMED_OUT]);
});

test("keeps a failure that follows a sent visible after the visible time", () => {
  const { sut, surface, timer } = makeSUT();

  sut.status("sent");
  sut.status("timed out");
  timer.elapse();

  expect(surface.messages).toEqual([SENT, TIMED_OUT]);
});

test("warns once when a second failure follows the first", () => {
  const { sut, surface } = makeSUT();

  sut.status("timed out");
  sut.warn("timed out");
  sut.status("rex failed");
  sut.warn("rex failed");

  expect(surface.messages).toEqual([
    TIMED_OUT,
    WARNED,
    {
      show: [
        { text: "rex", tone: "muted" },
        { text: "✗ rex failed", tone: "error" },
      ],
    },
  ]);
});

test("cancels the pending hide when waiting follows a sent", () => {
  const { sut, timer } = makeSUT();

  sut.status("sent");
  sut.status("waiting");

  expect(timer.messages).toEqual([{ after: VISIBLE_MILLISECONDS }, "cancel"]);
});

test("does not restart the hide for a sent that follows a sent", () => {
  const { sut, timer } = makeSUT();

  sut.status("sent");
  sut.status("sent");

  expect(timer.messages).toEqual([{ after: VISIBLE_MILLISECONDS }]);
});

function makeSUT(texts = DEFAULT_STATUS_TEXTS) {
  const surface = new StatusSurfaceSpy();
  const timer = new TimerSpy();
  const sut = new TimedFeedback(surface, texts, timer, VISIBLE_MILLISECONDS);
  trackForMemoryLeaks(sut, "TimedFeedback");
  trackForMemoryLeaks(surface, "StatusSurfaceSpy");
  trackForMemoryLeaks(timer, "TimerSpy");
  return { sut, surface, timer };
}
