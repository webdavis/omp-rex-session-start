import type { Environment } from "../rex/environment.ts";
import type { Feedback } from "../briefing/feedback.ts";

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
