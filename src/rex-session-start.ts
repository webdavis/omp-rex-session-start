import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { CachedRex } from "./cached-rex.ts";
import { CommandRex } from "./command-rex.ts";
import { CurrentContext } from "./current-context.ts";
import { FadingFeedback } from "./fading-feedback.ts";
import { MainAgentBriefing } from "./main-agent-briefing.ts";
import { OmpCommandRunner } from "./omp-command-runner.ts";
import { OmpFeedback } from "./omp-feedback.ts";
import { OmpPluginSettingsStore } from "./omp-plugin-settings-store.ts";
import { OmpSettings } from "./omp-settings.ts";
import { OmpTimer } from "./omp-timer.ts";
import { ProcessEnvironment } from "./process-environment.ts";
import { RexAppNamingPreference } from "./rex-app-naming-preference.ts";
import { RexSessionStartCommand } from "./rex-session-start-command.ts";
import type { StatusTexts } from "./status-texts.ts";
import { SessionStartNotice } from "./session-start-notice.ts";
import { SystemClock } from "./system-clock.ts";
import { WarnOnceFeedback } from "./warn-once-feedback.ts";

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
  const status = new OmpFeedback(() => current.get().ui, texts);
  const timer = new OmpTimer(current.get);
  const feedback = new WarnOnceFeedback(new FadingFeedback(status, status, timer, sentVisibleMilliseconds));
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

  omp.registerCommand("rex-session-start", {
    description: "Show the session-start text Rex sent the agent, and whether session naming is on",
    handler: async (_args, ctx) => ctx.ui.notify(await command.text(), "info"),
  });
}

export default async function rexSessionStart(omp: ExtensionAPI): Promise<void> {
  const settings = new OmpSettings(new OmpPluginSettingsStore());
  const cwd = process.cwd();
  rexSessionStartWith(omp, process.env, await settings.sentVisibleMilliseconds(cwd), await settings.statusTexts(cwd));
}
