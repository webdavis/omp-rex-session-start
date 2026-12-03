import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { EXTENSION } from "../domain/answer-wording.ts";
import type { StatusPiece } from "../domain/status-pieces.ts";
import type { StatusSurface } from "../controllers/status-surface.ts";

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
