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

test("cancels the timer that is pending once the first platform timer has fired", () => {
  const { sut, timers } = makeSUT();
  let ran = false;

  const cancel = sut.after(2_147_483_647 + 1_000, () => {
    ran = true;
  });
  timers.elapse();
  cancel();
  timers.elapse();

  expect([timers.messages, ran]).toEqual([
    [{ setTimeout: 2_147_483_647 }, { setTimeout: 1_000 }, "clears the timer it set"],
    false,
  ]);
});

test("never runs after an infinite delay", () => {
  const { sut, timers } = makeSUT();
  let ran = false;

  sut.after(Infinity, () => {
    ran = true;
  });
  timers.elapse();
  timers.elapse();

  expect([timers.messages, ran]).toEqual([
    [{ setTimeout: 2_147_483_647 }, { setTimeout: 2_147_483_647 }, { setTimeout: 2_147_483_647 }],
    false,
  ]);
});

type OmpTimers = Pick<ExtensionContext, "setTimeout" | "clearTimer">;
type OmpTimerHandle = ReturnType<OmpTimers["setTimeout"]>;

class OmpTimersSpy implements OmpTimers {
  messages: ({ setTimeout: number | undefined } | "clears the timer it set" | "clears another timer")[] = [];
  private handle: OmpTimerHandle | undefined;
  private pending: (() => void) | undefined;

  setTimeout(callback: () => void, milliseconds?: number): OmpTimerHandle {
    this.messages.push({ setTimeout: milliseconds });
    this.pending = callback;
    this.handle = {} as OmpTimerHandle;
    return this.handle;
  }

  clearTimer(timer: OmpTimerHandle): void {
    if (timer !== this.handle) {
      this.messages.push("clears another timer");
      return;
    }
    this.messages.push("clears the timer it set");
    this.pending = undefined;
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
