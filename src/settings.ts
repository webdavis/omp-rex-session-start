import type { StatusTexts } from "./status-texts.ts";

export interface Settings {
  sentVisibleMilliseconds(cwd: string): Promise<number>;
  statusTexts(cwd: string): Promise<StatusTexts>;
}
