import { expect, test } from "bun:test";
import { statusPiecesOf } from "../../../src/domain/status-pieces.ts";
import { DEFAULT_STATUS_TEXTS } from "../../../src/domain/status-texts.ts";

test("waiting is muted whole", () => {
  expect(statusPiecesOf("waiting", DEFAULT_STATUS_TEXTS)).toEqual([{ text: "rex → 1st prompt", tone: "muted" }]);
});

test("sent has a muted label and a successful state", () => {
  expect(statusPiecesOf("sent", DEFAULT_STATUS_TEXTS)).toEqual([
    { text: "rex", tone: "muted" },
    { text: "✓ armed", tone: "success" },
  ]);
});

test("a failure has a muted label and a failed state with the reason", () => {
  expect(statusPiecesOf("rex failed", DEFAULT_STATUS_TEXTS)).toEqual([
    { text: "rex", tone: "muted" },
    { text: "✗ rex failed", tone: "error" },
  ]);
});

test("a sent text of one word is successful whole", () => {
  expect(statusPiecesOf("sent", { ...DEFAULT_STATUS_TEXTS, sent: "armed" })).toEqual([
    { text: "armed", tone: "success" },
  ]);
});
