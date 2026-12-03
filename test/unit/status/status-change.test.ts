import { expect, test } from "bun:test";
import { statusChangeFor } from "../../../src/status/status-change.ts";

const VISIBLE_MILLISECONDS = 300_000;

test("shows a sent and hides it after the visible time", () => {
  expect(statusChangeFor("sent", undefined, VISIBLE_MILLISECONDS)).toEqual({
    kind: "replace",
    hideAfterMilliseconds: VISIBLE_MILLISECONDS,
  });
});

test("ignores a sent that follows a sent", () => {
  expect(statusChangeFor("sent", "sent", VISIBLE_MILLISECONDS)).toEqual({ kind: "ignore" });
});

test("shows a sent that follows a failure", () => {
  expect(statusChangeFor("sent", "timed out", VISIBLE_MILLISECONDS)).toEqual({
    kind: "replace",
    hideAfterMilliseconds: VISIBLE_MILLISECONDS,
  });
});

test("keeps a failure that follows a sent visible", () => {
  expect(statusChangeFor("timed out", "sent", VISIBLE_MILLISECONDS)).toEqual({
    kind: "replace",
    hideAfterMilliseconds: undefined,
  });
});

test("keeps waiting that follows a sent visible", () => {
  expect(statusChangeFor("waiting", "sent", VISIBLE_MILLISECONDS)).toEqual({
    kind: "replace",
    hideAfterMilliseconds: undefined,
  });
});
