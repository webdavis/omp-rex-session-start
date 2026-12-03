import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { EXTENSION } from "./domain/answer-wording.ts";
import { CachedRex } from "./controllers/cached-rex.ts";
import { CommandRex } from "./controllers/command-rex.ts";
import { CurrentContext } from "./infrastructure/current-context.ts";
import { MainAgentBriefing } from "./controllers/main-agent-briefing.ts";
import { OmpCommandRunner } from "./infrastructure/omp-command-runner.ts";
import { OmpStatusSurface } from "./infrastructure/omp-status-surface.ts";
import { OmpPluginSettingsStore } from "./infrastructure/omp-plugin-settings-store.ts";
import { OmpSettings } from "./controllers/omp-settings.ts";
import { OmpTimer } from "./infrastructure/omp-timer.ts";
import { ProcessEnvironment } from "./infrastructure/process-environment.ts";
import { RexAppNamingPreference } from "./controllers/rex-app-naming-preference.ts";
import { RexSessionStartCommand } from "./controllers/rex-session-start-command.ts";
import type { StatusTexts } from "./domain/status-texts.ts";
import { SessionStartNotice } from "./controllers/session-start-notice.ts";
import { SystemClock } from "./infrastructure/system-clock.ts";
import { TimedFeedback } from "./controllers/timed-feedback.ts";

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
