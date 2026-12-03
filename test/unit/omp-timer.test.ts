import { expect, test } from "bun:test";
import type { ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import { OmpTimer } from "../../src/omp-timer.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("runs after the delay, on omp's timer", () => {
  const { sut, timers } = makeSUT();
  let ran = false;

  sut.after(300_000, () => {
    ran = true;
  });
  timers.elapse();

  expect([timers.messages, ran]).toEqual([[{ setTimeout: 300_000 }], true]);
});

test("cancels the timer it set", () => {
  const { sut, timers } = makeSUT();

  const cancel = sut.after(300_000, () => {});
  cancel();

  expect(timers.messages).toEqual([{ setTimeout: 300_000 }, "clears the timer it set"]);
});

test("waits a delay longer than one platform timer holds as a chain of platform timers", () => {
  const { sut, timers } = makeSUT();
  let ran = false;

  sut.after(2_147_483_647 + 1_000, () => {
    ran = true;
  });
  timers.elapse();
  const ranAfterFirstTimer = ran;
  timers.elapse();

  expect([timers.messages, ranAfterFirstTimer, ran]).toEqual([
    [{ setTimeout: 2_147_483_647 }, { setTimeout: 1_000 }],
    false,
    true,
  ]);
});

type OmpTimers = Pick<ExtensionContext, "setTimeout" | "clearTimer">;
type OmpTimerHandle = ReturnType<OmpTimers["setTimeout"]>;

class OmpTimersSpy implements OmpTimers {
  messages: ({ setTimeout: number | undefined } | "clears the timer it set" | "clears another timer")[] = [];
  private readonly handle = {} as OmpTimerHandle;
  private pending: (() => void) | undefined;

  setTimeout(callback: () => void, milliseconds?: number): OmpTimerHandle {
    this.messages.push({ setTimeout: milliseconds });
    this.pending = callback;
    return this.handle;
  }

  clearTimer(timer: OmpTimerHandle): void {
    this.messages.push(timer === this.handle ? "clears the timer it set" : "clears another timer");
  }

  elapse(): void {
    this.pending?.();
  }
}

function makeSUT() {
  const timers = new OmpTimersSpy();
  const sut = new OmpTimer(() => timers);
  trackForMemoryLeaks(sut, "OmpTimer");
  trackForMemoryLeaks(timers, "OmpTimersSpy");
  return { sut, timers };
}
