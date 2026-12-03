import { expect, test } from "bun:test";
import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { OmpStatusSurface } from "../../src/omp-status-surface.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("init does not message omp's UI", () => {
  const { ui } = makeSUT();

  expect(ui.messages).toEqual([]);
});

test("shows each piece in its tone's theme colour, separated by a space", () => {
  const { sut, ui } = makeSUT();

  sut.show([
    { text: "rex", tone: "muted" },
    { text: "✓ armed", tone: "success" },
  ]);

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<muted>rex</muted> <success>✓ armed</success>"] }]);
});

test("shows an error piece in the error colour", () => {
  const { sut, ui } = makeSUT();

  sut.show([{ text: "✗ timed out", tone: "error" }]);

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", "<error>✗ timed out</error>"] }]);
});

test("clears the status", () => {
  const { sut, ui } = makeSUT();

  sut.clear();

  expect(ui.messages).toEqual([{ setStatus: ["rex-session-start", undefined] }]);
});

test("warns with the message", () => {
  const { sut, ui } = makeSUT();

  sut.warn("rex-session-start: couldn't send Rex's session-start text: timed out");

  expect(ui.messages).toEqual([
    { notify: ["rex-session-start: couldn't send Rex's session-start text: timed out", "warning"] },
  ]);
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

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpStatusSurface(() => ui);
  trackForMemoryLeaks(sut, "OmpStatusSurface");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
