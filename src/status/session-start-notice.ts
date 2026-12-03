import type { Environment } from "../session-start/environment.ts";
import type { Feedback } from "../session-start/feedback.ts";

export class SessionStartNotice {
  constructor(
    private readonly environment: Pick<Environment, "isInsideRex">,
    private readonly feedback: Pick<Feedback, "status">,
  ) {}

  show(isMainAgent: boolean): void {
    if (!isMainAgent || !this.environment.isInsideRex()) return;
    this.feedback.status("waiting");
  }
}
