import { expect, test } from "bun:test";
import { CachedRex } from "../../../src/session-start/cached-rex.ts";
import type { RexAnswer } from "../../../src/session-start/rex-answer.ts";
import { RexSpy } from "../../helpers/rex-spy.ts";
import { ClockStub } from "../../helpers/clock-stub.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const SESSION_START: RexAnswer = {
  kind: "answer",
  text: "You're running in a Rex terminal.\n",
  agentsNameSessions: false,
};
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

test("keeps rex's failure until the clock says it may ask again", async () => {
  const { sut, rex, clock } = makeSUT([TIMED_OUT, SESSION_START]);

  await sut.ask();
  clock.time += ONE_MINUTE_MS - 1;

  expect([await sut.ask(), rex.asks]).toEqual([TIMED_OUT, 1]);
});

function makeSUT(answers: RexAnswer[]) {
  const rex = new RexSpy(answers);
  const clock = new ClockStub();
  const sut = new CachedRex(rex, clock);
  trackForMemoryLeaks(sut, "CachedRex");
  trackForMemoryLeaks(rex, "RexSpy");
  trackForMemoryLeaks(clock, "ClockStub");
  return { sut, rex, clock };
}
