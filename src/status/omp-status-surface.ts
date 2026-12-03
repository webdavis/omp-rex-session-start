import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { EXTENSION } from "../session-start/answer-wording.ts";
import type { StatusPiece } from "./status-pieces.ts";
import type { StatusSurface } from "./status-surface.ts";

type StatusUI = Pick<ExtensionUIContext, "setStatus" | "notify"> & { theme: Pick<ExtensionTheme, "fg"> };

export class OmpStatusSurface implements StatusSurface {
  constructor(private readonly currentUI: () => StatusUI) {}

  show(pieces: StatusPiece[]): void {
    const { theme } = this.currentUI();
    this.currentUI().setStatus(EXTENSION, pieces.map(({ text, tone }) => theme.fg(tone, text)).join(" "));
  }

  clear(): void {
    this.currentUI().setStatus(EXTENSION, undefined);
  }

  warn(message: string): void {
    this.currentUI().notify(message, "warning");
  }
}
