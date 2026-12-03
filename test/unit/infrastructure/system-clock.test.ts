import { expect, test } from "bun:test";
import { SystemClock } from "../../../src/infrastructure/system-clock.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("gives the current time in milliseconds", () => {
  const sut = makeSUT();
  const before = Date.now();

  const now = sut.now();

  expect(now).toBeGreaterThanOrEqual(before);
  expect(now).toBeLessThanOrEqual(Date.now());
});

function makeSUT() {
  const sut = new SystemClock();
  trackForMemoryLeaks(sut, "SystemClock");
  return sut;
}
