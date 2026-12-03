export type CancelTimer = () => void;

export interface Timer {
  after(milliseconds: number, run: () => void): CancelTimer;
}
