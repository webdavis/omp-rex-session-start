import { expect, test } from "bun:test";
import { CachedRex } from "../../src/cached-rex.ts";
import type { Clock } from "../../src/clock.ts";
import type { Rex, RexAnswer } from "../../src/rex.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const SESSION_START: RexAnswer = { kind: "answer", text: "You're running in a Rex terminal.\n" };
const TIMED_OUT: RexAnswer = { kind: "failure", reason: "timed out" };
const ONE_MINUTE_MS = 60_000;

test("passes rex's first answer through", async () => {
  const { sut } = makeSUT([SESSION_START]);

  expect(await sut.ask()).toEqual(SESSION_START);
});

test("reuses rex's answer", async () => {
  const { sut } = makeSUT([SESSION_START]);

  await sut.ask();

  expect(await sut.ask()).toEqual(SESSION_START);
});

test("doesn't ask rex again once it has answered", async () => {
  const { sut, rex } = makeSUT([SESSION_START]);

  await sut.ask();
  await sut.ask();

  expect(rex.asks).toBe(1);
});

test("asks rex again a minute after it failed", async () => {
  const { sut, clock } = makeSUT([TIMED_OUT, SESSION_START]);

  await sut.ask();
  clock.time += ONE_MINUTE_MS;

  expect(await sut.ask()).toEqual(SESSION_START);
});

test("returns rex's failure for a minute after it failed", async () => {
  const { sut, clock } = makeSUT([TIMED_OUT, SESSION_START]);

  await sut.ask();
  clock.time += ONE_MINUTE_MS - 1;

  expect(await sut.ask()).toEqual(TIMED_OUT);
});

test("doesn't ask rex again for a minute after it failed", async () => {
  const { sut, rex, clock } = makeSUT([TIMED_OUT, SESSION_START]);

  await sut.ask();
  clock.time += ONE_MINUTE_MS - 1;
  await sut.ask();

  expect(rex.asks).toBe(1);
});

class RexSpy implements Rex {
  asks = 0;

  constructor(private readonly answers: RexAnswer[]) {}

  async ask(): Promise<RexAnswer> {
    const answer = this.answers[this.asks] ?? { kind: "outside" };
    this.asks += 1;
    return answer;
  }
}

class FakeClock implements Clock {
  time = 0;

  now(): number {
    return this.time;
  }
}

function makeSUT(answers: RexAnswer[]) {
  const rex = new RexSpy(answers);
  const clock = new FakeClock();
  const sut = new CachedRex(rex, clock);
  trackForMemoryLeaks(sut, "CachedRex");
  trackForMemoryLeaks(rex, "RexSpy");
  trackForMemoryLeaks(clock, "FakeClock");
  return { sut, rex, clock };
}
