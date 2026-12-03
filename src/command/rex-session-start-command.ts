import { wordingOf } from "../session-start/answer-wording.ts";
import type { NamingPreference } from "../session-start/naming-preference.ts";
import type { Rex } from "../session-start/rex.ts";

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
