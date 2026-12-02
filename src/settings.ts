export interface Settings {
  sentVisibleMilliseconds(cwd: string): Promise<number>;
}
