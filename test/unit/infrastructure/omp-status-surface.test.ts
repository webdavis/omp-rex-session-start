import { expect, test } from "bun:test";
import { OmpStatusSurface } from "../../../src/infrastructure/omp-status-surface.ts";
import { UISpy } from "../../helpers/ui-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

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

function makeSUT() {
  const ui = new UISpy();
  const sut = new OmpStatusSurface(() => ui);
  trackForMemoryLeaks(sut, "OmpStatusSurface");
  trackForMemoryLeaks(ui, "UISpy");
  return { sut, ui };
}
