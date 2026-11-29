import { expect, test } from "bun:test";
import { CachedRex } from "../../src/cached-rex.ts";
import type { Clock } from "../../src/clock.ts";
import type { Rex, RexAnswer } from "../../src/rex.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const SESSION_START: RexAnswer = { kind: "answer", text: "You're running in a Rex terminal.\n" };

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
