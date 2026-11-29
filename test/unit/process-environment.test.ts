import { expect, test } from "bun:test";
import { ProcessEnvironment } from "../../src/process-environment.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("is inside Rex when REX_BLOCK is set", () => {
  const sut = makeSUT({ REX_BLOCK: "block:01a1" });

  expect(sut.isInsideRex()).toBe(true);
});

test("is outside Rex when REX_BLOCK is unset", () => {
  const sut = makeSUT({});

  expect(sut.isInsideRex()).toBe(false);
});

function makeSUT(variables: Record<string, string | undefined>) {
  const sut = new ProcessEnvironment(variables);
  trackForMemoryLeaks(sut, "ProcessEnvironment");
  return sut;
}
