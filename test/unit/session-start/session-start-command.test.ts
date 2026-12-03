import { expect, test } from "bun:test";
import { sessionStartCommandFor } from "../../../src/session-start/session-start-command.ts";

test("asks rex for its omp session-start text", () => {
  const { command, args } = sessionStartCommandFor(undefined, false);

  expect([command, args.slice(0, 4)]).toEqual(["rex", ["__internal", "session-start", "--agent", "omp"]]);
});

test("tells rex agents don't name sessions when the Rex app's setting is off", () => {
  expect(sessionStartCommandFor(undefined, false).args).toContain("--feature-session-naming=false");
});

test("tells rex agents name sessions when the Rex app's setting is on", () => {
  expect(sessionStartCommandFor(undefined, true).args).toContain("--feature-session-naming=true");
});

test("runs rex from Rex's bin folder when it's set", () => {
  expect(sessionStartCommandFor("/opt/rex/bin", false).command).toBe("/opt/rex/bin/rex");
});
