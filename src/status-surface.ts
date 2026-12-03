import type { StatusPiece } from "./status-pieces.ts";

export interface StatusSurface {
  show(pieces: StatusPiece[]): void;
  clear(): void;
  warn(message: string): void;
}
