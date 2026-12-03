import { wordingOf } from "./answer-wording.ts";
import type { Command } from "./command.ts";
import type { NamingPreference } from "./naming-preference.ts";
import type { Rex } from "./rex.ts";

export class RexSessionStartCommand implements Command {
  constructor(
    private readonly rex: Rex,
    private readonly naming: NamingPreference,
  ) {}

  async text(): Promise<string> {
    const naming = (await this.naming.agentsNameSessions()) ? "on" : "off";
    return `${wordingOf(await this.rex.ask())}\n\nSession naming: ${naming}`;
  }
}
