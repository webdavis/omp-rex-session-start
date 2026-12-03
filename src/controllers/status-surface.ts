import type { StatusPiece } from "../domain/status-pieces.ts";

export interface StatusSurface {
  show(pieces: StatusPiece[]): void;
  clear(): void;
  warn(message: string): void;
}
