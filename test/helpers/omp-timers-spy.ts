import type { ExtensionContext } from "@oh-my-pi/pi-coding-agent";

type OmpTimers = Pick<ExtensionContext, "setTimeout" | "clearTimer">;
type OmpTimerHandle = ReturnType<OmpTimers["setTimeout"]>;

export class OmpTimersSpy implements OmpTimers {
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
