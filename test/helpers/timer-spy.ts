import type { CancelTimer, Timer } from "../../src/controllers/timer.ts";

export class TimerSpy implements Timer {
  messages: ({ after: number } | "cancel")[] = [];
  private pending: (() => void) | undefined;

  after(milliseconds: number, run: () => void): CancelTimer {
    this.messages.push({ after: milliseconds });
    this.pending = run;
    return () => {
      this.messages.push("cancel");
      this.pending = undefined;
    };
  }

  elapse(): void {
    this.pending?.();
    this.pending = undefined;
  }
}
