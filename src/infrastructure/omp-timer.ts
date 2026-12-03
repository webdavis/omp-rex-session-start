import type { ExtensionContext } from "@oh-my-pi/pi-coding-agent";
import type { CancelTimer, Timer } from "../controllers/timer.ts";

type OmpTimers = Pick<ExtensionContext, "setTimeout" | "clearTimer">;
type OmpTimerHandle = ReturnType<OmpTimers["setTimeout"]>;

const LONGEST_PLATFORM_DELAY = 2_147_483_647;

export class OmpTimer implements Timer {
  constructor(private readonly currentTimers: () => OmpTimers) {}

  after(milliseconds: number, run: () => void): CancelTimer {
    const timers = this.currentTimers();
    let remaining = milliseconds;
    let timer: OmpTimerHandle;
    const wait = () => {
      const delay = Math.min(remaining, LONGEST_PLATFORM_DELAY);
      remaining -= delay;
      timer = timers.setTimeout(remaining > 0 ? wait : run, delay);
    };
    wait();
    return () => timers.clearTimer(timer);
  }
}
