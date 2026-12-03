import { expect, test } from "bun:test";
import { millisecondsIn } from "../../../src/settings/duration.ts";

test("a number is that many minutes", () => {
  expect(millisecondsIn(2)).toBe(120_000);
});

test("text without a unit is that many minutes", () => {
  expect(millisecondsIn("2")).toBe(120_000);
});

test("seconds", () => {
  expect(millisecondsIn("30s")).toBe(30_000);
});

test("minutes written with their unit", () => {
  expect(millisecondsIn("2m")).toBe(120_000);
});

test("hours", () => {
  expect(millisecondsIn("1h")).toBe(3_600_000);
});

test("days", () => {
  expect(millisecondsIn("1d")).toBe(86_400_000);
});

test("the sum of the units", () => {
  expect(millisecondsIn("1h30m")).toBe(5_400_000);
});

test("text that is not a duration is no duration", () => {
  expect(millisecondsIn("soon")).toBeUndefined();
});

test("a value that is neither a number nor text is no duration", () => {
  expect(millisecondsIn(true)).toBeUndefined();
});
