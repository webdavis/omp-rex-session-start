import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { EXTENSION } from "./answer-wording.ts";
import { CachedRex } from "./cached-rex.ts";
import { CommandRex } from "./command-rex.ts";
import { CurrentContext } from "./current-context.ts";
import { MainAgentBriefing } from "./main-agent-briefing.ts";
import { OmpCommandRunner } from "./omp-command-runner.ts";
import { OmpStatusSurface } from "./omp-status-surface.ts";
import { OmpPluginSettingsStore } from "./omp-plugin-settings-store.ts";
import { OmpSettings } from "./omp-settings.ts";
import { OmpTimer } from "./omp-timer.ts";
import { ProcessEnvironment } from "./process-environment.ts";
import { RexAppNamingPreference } from "./rex-app-naming-preference.ts";
import { RexSessionStartCommand } from "./rex-session-start-command.ts";
import type { StatusTexts } from "./status-texts.ts";
import { SessionStartNotice } from "./session-start-notice.ts";
import { SystemClock } from "./system-clock.ts";
import { TimedFeedback } from "./timed-feedback.ts";

type Omp = Pick<ExtensionAPI, "exec" | "on" | "registerCommand">;

export function rexSessionStartWith(
  omp: Omp,
  variables: Record<string, string | undefined>,
  sentVisibleMilliseconds: number,
  texts: StatusTexts,
): void {
  const current = new CurrentContext();
  const runner = new OmpCommandRunner((command, args, options) => omp.exec(command, args, options));
  const environment = new ProcessEnvironment(variables);
  const naming = new RexAppNamingPreference(runner);
  const rex = new CachedRex(new CommandRex(runner, environment, naming), new SystemClock());
  const feedback = new TimedFeedback(
    new OmpStatusSurface(() => current.get().ui),
    texts,
    new OmpTimer(current.get),
    sentVisibleMilliseconds,
  );
  const briefing = new MainAgentBriefing(rex, feedback);
  const notice = new SessionStartNotice(environment, feedback);
  const command = new RexSessionStartCommand(rex, naming);

  omp.on(
    "session_start",
    current.tracking((_event, ctx) => notice.show(ctx.agent.kind === "main")),
  );

  omp.on(
    "before_agent_start",
    current.tracking(async (event, ctx) => ({
      systemPrompt: await briefing.promptFor(event.systemPrompt, ctx.agent.kind === "main"),
    })),
  );

  omp.registerCommand(EXTENSION, {
    description: "Show the session-start text Rex sent the agent, and whether session naming is on",
    handler: async (_args, ctx) => ctx.ui.notify(await command.text(), "info"),
  });
}

export default async function rexSessionStart(omp: ExtensionAPI): Promise<void> {
  const { sentVisibleMilliseconds, statusTexts } = await new OmpSettings(new OmpPluginSettingsStore()).resolve(
    process.cwd(),
  );
  rexSessionStartWith(omp, process.env, sentVisibleMilliseconds, statusTexts);
}
