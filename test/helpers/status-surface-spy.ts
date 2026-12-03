import type { StatusPiece } from "../../src/domain/status-pieces.ts";
import type { StatusSurface } from "../../src/controllers/status-surface.ts";

export class StatusSurfaceSpy implements StatusSurface {
  messages: ({ show: StatusPiece[] } | "clear" | { warn: string })[] = [];

  show(pieces: StatusPiece[]): void {
    this.messages.push({ show: pieces });
  }

  clear(): void {
    this.messages.push("clear");
  }

  warn(message: string): void {
    this.messages.push({ warn: message });
  }
}
