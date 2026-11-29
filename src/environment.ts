export interface Environment {
  isInsideRex(): boolean;
  rexBinDir(): string | undefined;
}
