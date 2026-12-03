import type { ExtensionContext, ExtensionHandler } from "@oh-my-pi/pi-coding-agent";

type Context = Pick<ExtensionContext, "ui" | "setTimeout" | "clearTimer">;

export class CurrentContext {
  private context: Context | undefined;

  get = (): Context => this.context!;

  tracking<Handler extends ExtensionHandler<never, unknown>>(handler: Handler): Handler {
    const tracked: ExtensionHandler<never, unknown> = (event, ctx) => {
      this.context = ctx;
      return handler(event, ctx);
    };
    return tracked as Handler;
  }
}
