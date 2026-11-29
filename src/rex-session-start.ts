import type { ExtensionAPI, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";
import { CachedRex } from "./cached-rex.ts";
import { CommandRex } from "./command-rex.ts";
import { MainAgentBriefing } from "./main-agent-briefing.ts";
import { OmpCommandRunner } from "./omp-command-runner.ts";
import { OmpFeedback } from "./omp-feedback.ts";
import { ProcessEnvironment } from "./process-environment.ts";
import { RexAppNamingPreference } from "./rex-app-naming-preference.ts";
import { RexSessionStartCommand } from "./rex-session-start-command.ts";
import { SessionStartNotice } from "./session-start-notice.ts";
import { SystemClock } from "./system-clock.ts";
import { WarnOnceFeedback } from "./warn-once-feedback.ts";

type Omp = Pick<ExtensionAPI, "exec" | "on" | "registerCommand">;

export function rexSessionStartWith(omp: Omp, variables: Record<string, string | undefined>): void {
  let currentUI: Pick<ExtensionUIContext, "setStatus" | "notify">;
  const runner = new OmpCommandRunner((command, args, options) => omp.exec(command, args, options));
  const environment = new ProcessEnvironment(variables);
  const naming = new RexAppNamingPreference(runner);
  const rex = new CachedRex(new CommandRex(runner, environment, naming), new SystemClock());
  const feedback = new WarnOnceFeedback(new OmpFeedback(() => currentUI));
  const briefing = new MainAgentBriefing(rex, feedback);
  const notice = new SessionStartNotice(environment, feedback);
  const command = new RexSessionStartCommand(rex, naming);

  omp.on("session_start", (_event, ctx) => {
    currentUI = ctx.ui;
    notice.show(ctx.agent.kind === "main");
  });

  omp.on("before_agent_start", async (event, ctx) => {
    currentUI = ctx.ui;
    return { systemPrompt: await briefing.promptFor(event.systemPrompt, ctx.agent.kind === "main") };
  });

  omp.registerCommand("rex-session-start", {
    description: "Show the session-start text Rex sent the agent, and whether session naming is on",
    handler: async (_args, ctx) => ctx.ui.notify(await command.text(), "info"),
  });
}

export default function rexSessionStart(omp: ExtensionAPI): void {
  rexSessionStartWith(omp, process.env);
}
