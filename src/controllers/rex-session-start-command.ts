import { wordingOf } from "../domain/answer-wording.ts";
import type { NamingPreference } from "./naming-preference.ts";
import type { Rex } from "./rex.ts";

export class RexSessionStartCommand {
  constructor(
    private readonly rex: Rex,
    private readonly naming: NamingPreference,
  ) {}

  async text(): Promise<string> {
    const answer = await this.rex.ask();
    const agentsNameSessions =
      answer.kind === "answer" ? answer.agentsNameSessions : await this.naming.agentsNameSessions();
    return `${wordingOf(answer)}\n\nSession naming: ${agentsNameSessions ? "on" : "off"}`;
  }
}
