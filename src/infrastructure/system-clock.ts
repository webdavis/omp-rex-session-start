import type { Clock } from "../controllers/clock.ts";

export class SystemClock implements Clock {
  now(): number {
    return Date.now();
  }
}
