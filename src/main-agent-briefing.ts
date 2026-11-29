import type { Briefing } from "./briefing.ts";
import type { Feedback } from "./feedback.ts";
import type { Rex } from "./rex.ts";

export class MainAgentBriefing implements Briefing {
  constructor(
    private readonly rex: Rex,
    private readonly feedback: Feedback,
  ) {}

  async promptFor(basePrompt: string | string[], isMainAgent: boolean): Promise<string[]> {
    const prompt = [basePrompt].flat();
    if (!isMainAgent) return prompt;
    const answer = await this.rex.ask();
    if (answer.kind === "failure") {
      this.feedback.status(answer.reason);
      this.feedback.warn(answer.reason);
    }
    if (answer.kind !== "answer") return prompt;
    this.feedback.status("sent");
    return [...prompt, answer.text];
  }
}
