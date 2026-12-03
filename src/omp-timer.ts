import type { ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import type { CancelTimer, Timer } from "./timer.ts";

type OmpTimers = Pick<ExtensionContext, "setTimeout" | "clearTimer">;

export class OmpTimer implements Timer {
  constructor(private readonly currentTimers: () => OmpTimers) {}

  after(milliseconds: number, run: () => void): CancelTimer {
    const timers = this.currentTimers();
    const timer = timers.setTimeout(run, milliseconds);
    return () => timers.clearTimer(timer);
  }
}
