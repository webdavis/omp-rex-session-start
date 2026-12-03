import { expect, test } from "bun:test";
import { resolvedSettingsOf } from "../../../src/settings/resolved-settings.ts";

const FIVE_MINUTES = 300_000;

test("the sent status is visible for 5 minutes when no time is set", () => {
  expect(resolvedSettingsOf({}).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("the sent status is visible for the time that is set", () => {
  expect(resolvedSettingsOf({ sentVisibleFor: "1h30m" }).sentVisibleMilliseconds).toBe(5_400_000);
});

test("the sent status is visible for the minutes that are set", () => {
  expect(resolvedSettingsOf({ sentVisibleFor: 2 }).sentVisibleMilliseconds).toBe(120_000);
});

test("the sent status is visible for 5 minutes when the time that is set is not a number", () => {
  expect(resolvedSettingsOf({ sentVisibleFor: "soon" }).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("the sent status is visible for 5 minutes when the time that is set is not above zero", () => {
  expect(resolvedSettingsOf({ sentVisibleFor: 0 }).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("the status texts are the defaults when none is set", () => {
  expect(resolvedSettingsOf({}).statusTexts).toEqual({
    waiting: "rex → 1st prompt",
    sent: "rex ✓ armed",
    failed: "rex ✗",
  });
});

test("the waiting text is the one that is set", () => {
  expect(resolvedSettingsOf({ waitingText: "rex: hold on" }).statusTexts.waiting).toBe("rex: hold on");
});

test("the sent text is the one that is set", () => {
  expect(resolvedSettingsOf({ sentText: "rex ok" }).statusTexts.sent).toBe("rex ok");
});

test("the failed text is the one that is set", () => {
  expect(resolvedSettingsOf({ failedText: "rex down:" }).statusTexts.failed).toBe("rex down:");
});

test("a status text that is not text gives its default", () => {
  expect(resolvedSettingsOf({ sentText: 5 }).statusTexts.sent).toBe("rex ✓ armed");
});

test("a blank status text gives its default", () => {
  expect(resolvedSettingsOf({ waitingText: "  " }).statusTexts.waiting).toBe("rex → 1st prompt");
});
