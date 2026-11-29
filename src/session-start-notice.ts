import type { Environment } from "./environment.ts";
import type { Feedback } from "./feedback.ts";

export class SessionStartNotice {
  constructor(
    private readonly environment: Environment,
    private readonly feedback: Feedback,
  ) {}

  show(isMainAgent: boolean): void {
    if (!isMainAgent || !this.environment.isInsideRex()) return;
    this.feedback.status("waiting");
  }
}
