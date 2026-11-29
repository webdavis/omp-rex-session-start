export type Outcome = "sent";

export interface Feedback {
  status(outcome: Outcome): void;
}
