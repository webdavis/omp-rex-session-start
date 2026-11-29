import type { ExtensionHandler, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";

type UI = Pick<ExtensionUIContext, "setStatus" | "notify">;

export class CurrentUI {
  private ui: UI | undefined;

  get = (): UI => this.ui!;

  tracking<Handler extends ExtensionHandler<never, unknown>>(handler: Handler): Handler {
    const tracked: ExtensionHandler<never, unknown> = (event, ctx) => {
      this.ui = ctx.ui;
      return handler(event, ctx);
    };
    return tracked as Handler;
  }
}
