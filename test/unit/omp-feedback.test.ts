import { expect, test } from "bun:test";
import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { OmpFeedback } from "../../src/omp-feedback.ts";
import { DEFAULT_STATUS_TEXTS } from "../../src/status-texts.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("shows that Rex's session-start text was sent", () => {
  const { sut, ui } = makeSUT();

  sut.status("sent");

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<muted>rex</muted> <success>✓ armed</success>"] }]);
});

test("shows that Rex's session-start text is waiting for the first prompt", () => {
  const { sut, ui } = makeSUT();

  sut.status("waiting");

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<muted>rex → 1st prompt</muted>"] }]);
});

test("shows why Rex's session-start text wasn't sent", () => {
  const { sut, ui } = makeSUT();

  sut.status("timed out");

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<muted>rex</muted> <error>✗ timed out</error>"] }]);
});

test("warns that Rex's session-start text couldn't be sent, with the reason", () => {
  const { sut, ui } = makeSUT();

  sut.warn("timed out");

  expect(ui.messages).toEqual([
    { notify: ["rex-session-start: couldn't send Rex's session-start text: timed out", "warning"] },
  ]);
});

test("clears its status", () => {
  const { sut, ui } = makeSUT();

  sut.clear();

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", undefined] }]);
});

test("colors a sent text of one word whole", () => {
  const { sut, ui } = makeSUT({ ...DEFAULT_STATUS_TEXTS, sent: "armed" });

  sut.status("sent");

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<success>armed</success>"] }]);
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
  const sut = new OmpFeedback(() => ui, texts);
  trackForMemoryLeaks(sut, "OmpFeedback");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
