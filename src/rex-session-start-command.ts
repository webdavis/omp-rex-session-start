import type { Command } from "./command.ts";
import type { NamingPreference } from "./naming-preference.ts";
import type { Rex, RexAnswer } from "./rex.ts";

const EXTENSION = "rex-session-start";

export class RexSessionStartCommand implements Command {
  constructor(
    private readonly rex: Rex,
    private readonly naming: NamingPreference,
  ) {}

  async text(): Promise<string> {
    const naming = (await this.naming.agentsNameSessions()) ? "on" : "off";
    return `${describe(await this.rex.ask())}\n\nSession naming: ${naming}`;
  }
}

function describe(answer: RexAnswer): string {
  if (answer.kind === "outside") return `${EXTENSION}: omp isn't running in a Rex pane, so nothing was sent`;
  if (answer.kind === "failure") return `${EXTENSION}: couldn't send Rex's session-start text: ${answer.reason}`;
  return `${EXTENSION}: sent Rex's session-start text:\n\n${answer.text}`;
}
