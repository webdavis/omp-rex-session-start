import type { Clock } from "../../src/controllers/clock.ts";

export class ClockStub implements Clock {
  time = 0;

  now(): number {
    return this.time;
  }
}
