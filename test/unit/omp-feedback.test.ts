import { expect, test } from "bun:test";
import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { OmpFeedback } from "../../src/omp-feedback.ts";
import { DEFAULT_STATUS_TEXTS } from "../../src/status-texts.ts";
import { TimerSpy } from "../helpers/timer-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const VISIBLE_MILLISECONDS = 300_000;
const SENT = { setStatus: ["rex-session-start", "<muted>rex</muted> <success>✓ armed</success>"] };
const TIMED_OUT = { setStatus: ["rex-session-start", "<muted>rex</muted> <error>✗ timed out</error>"] };
const HIDDEN = { setStatus: ["rex-session-start", undefined] };
const WARNED = { notify: ["rex-session-start: couldn't send Rex's session-start text: timed out", "warning"] };

test("init does not message its collaborators", () => {
  const { ui, timer } = makeSUT();

  expect([ui.messages, timer.messages]).toEqual([[], []]);
});

test("shows that Rex's session-start text was sent", () => {
  const { sut, ui } = makeSUT();

  sut.status("sent");

  expect(ui.messages).toEqual([SENT]);
});

test("shows that Rex's session-start text is waiting for the first prompt", () => {
  const { sut, ui } = makeSUT();

  sut.status("waiting");

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<muted>rex → 1st prompt</muted>"] }]);
});

test("shows why Rex's session-start text wasn't sent", () => {
  const { sut, ui } = makeSUT();

  sut.status("timed out");

  expect(ui.messages).toEqual([TIMED_OUT]);
});

test("warns that Rex's session-start text couldn't be sent, with the reason", () => {
  const { sut, ui } = makeSUT();

  sut.warn("timed out");

  expect(ui.messages).toEqual([WARNED]);
});

test("colors a sent text of one word whole", () => {
  const { sut, ui } = makeSUT({ ...DEFAULT_STATUS_TEXTS, sent: "armed" });

  sut.status("sent");

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<success>armed</success>"] }]);
});

test("hides a sent status after the visible time", () => {
  const { sut, ui, timer } = makeSUT();

  sut.status("sent");
  timer.elapse();

  expect([timer.messages, ui.messages]).toEqual([[{ after: VISIBLE_MILLISECONDS }], [SENT, HIDDEN]]);
});

test("shows nothing for a sent that follows a sent", () => {
  const { sut, ui } = makeSUT();

  sut.status("sent");
  sut.status("sent");

  expect(ui.messages).toEqual([SENT]);
});

test("shows a sent that follows a failure", () => {
  const { sut, ui } = makeSUT();

  sut.status("sent");
  sut.status("timed out");
  sut.status("sent");

  expect(ui.messages).toEqual([SENT, TIMED_OUT, SENT]);
});

test("cancels the pending hide when a failure follows a sent", () => {
  const { sut, timer } = makeSUT();

  sut.status("sent");
  sut.status("timed out");

  expect(timer.messages).toEqual([{ after: VISIBLE_MILLISECONDS }, "cancel"]);
});

test("drops warnings after the first", () => {
  const { sut, ui } = makeSUT();

  sut.warn("timed out");
  sut.warn("rex failed");

  expect(ui.messages).toEqual([WARNED]);
});

test("still shows a status after a warning", () => {
  const { sut, ui } = makeSUT();

  sut.warn("timed out");
  sut.status("timed out");

  expect(ui.messages).toEqual([WARNED, TIMED_OUT]);
});

test("keeps a failure that follows a sent visible after the visible time", () => {
  const { sut, ui, timer } = makeSUT();

  sut.status("sent");
  sut.status("timed out");
  timer.elapse();

  expect(ui.messages).toEqual([SENT, TIMED_OUT]);
});

test("warns once when a second failure follows the first", () => {
  const { sut, ui } = makeSUT();

  sut.status("timed out");
  sut.warn("timed out");
  sut.status("rex failed");
  sut.warn("rex failed");

  expect(ui.messages).toEqual([
    TIMED_OUT,
    WARNED,
    { setStatus: ["rex-session-start", "<muted>rex</muted> <error>✗ rex failed</error>"] },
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

class UISpy implements Pick<ExtensionUIContext, "setStatus" | "notify"> {
  messages: object[] = [];
  theme: Pick<ExtensionTheme, "fg"> = { fg: (color, text) => `<${color}>${text}</${color}>` };

  setStatus(key: string, text: string | undefined): void {
    this.messages.push({ setStatus: [key, text] });
  }

  notify(message: string, type?: "info" | "warning" | "error"): void {
    this.messages.push({ notify: [message, type] });
  }
}

function makeSUT(texts = DEFAULT_STATUS_TEXTS) {
  const ui = new UISpy();
  const timer = new TimerSpy();
  const sut = new OmpFeedback(() => ui, texts, timer, VISIBLE_MILLISECONDS);
  trackForMemoryLeaks(sut, "OmpFeedback");
  trackForMemoryLeaks(ui, "UISpy");
  trackForMemoryLeaks(timer, "TimerSpy");
  return { sut, ui, timer };
}
