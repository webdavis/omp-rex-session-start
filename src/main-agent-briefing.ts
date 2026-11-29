import type { Briefing } from "./briefing.ts";
import type { Feedback } from "./feedback.ts";
import type { Rex } from "./rex.ts";

export class MainAgentBriefing implements Briefing {
  constructor(
    private readonly rex: Rex,
    private readonly feedback: Feedback,
  ) {}

  async promptFor(basePrompt: string[], _isMainAgent: boolean): Promise<string[]> {
    const answer = await this.rex.ask();
    return answer.kind === "answer" ? [...basePrompt, answer.text] : basePrompt;
  }
}
