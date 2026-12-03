import type { ExecOptions, ExecResult } from "@oh-my-pi/pi-coding-agent";

export class OmpSpy {
  ran: string[] = [];

  constructor(private readonly sessionStartText: string) {}

  notifications: string[] = [];
  statuses: (string | undefined)[] = [];
  private sessionStart: ((event: never, ctx: never) => unknown) | undefined;
  private beforeAgentStart: ((event: never, ctx: never) => unknown) | undefined;
  private readonly commands = new Map<string, (args: string, ctx: never) => Promise<void>>();
  private readonly timers: { milliseconds: number | undefined; run: () => void }[] = [];
  private readonly ui = {
    setStatus: (_key: string, text: string | undefined) => {
      this.statuses.push(text);
    },
    theme: { fg: (_color: string, text: string) => text },
    notify: (message: string) => {
      this.notifications.push(message);
    },
  };
  private readonly context = {
    ui: this.ui,
    setTimeout: (run: () => void, milliseconds?: number) => {
      this.timers.push({ milliseconds, run });
    },
    clearTimer: () => {},
  };

  exec = async (command: string, _args: string[], _options?: ExecOptions): Promise<ExecResult> => {
    this.ran.push(command);
    const stdout = command === "defaults" ? "0\n" : this.sessionStartText;
    return { stdout, stderr: "", code: 0, killed: false };
  };

  on = (event: string, handler: (event: never, ctx: never) => unknown): void => {
    if (event === "session_start") this.sessionStart = handler;
    if (event === "before_agent_start") this.beforeAgentStart = handler;
  };

  registerCommand = (name: string, options: { handler: (args: string, ctx: never) => Promise<void> }): void => {
    this.commands.set(name, options.handler);
  };

  startSession(kind: "main" | "sub" = "main"): unknown {
    return this.sessionStart?.({ type: "session_start" } as never, { agent: { kind }, ...this.context } as never);
  }

  startMainAgent(systemPrompt: string[]): unknown {
    return this.beforeAgentStart!({ systemPrompt } as never, { agent: { kind: "main" }, ...this.context } as never);
  }

  runCommand(name: string): Promise<void> {
    return this.commands.get(name)!("", { ui: this.ui } as never);
  }

  elapse(milliseconds: number): void {
    for (const timer of this.timers) if (timer.milliseconds === milliseconds) timer.run();
  }
}
