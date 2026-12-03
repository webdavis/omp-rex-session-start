import { expect, test } from "bun:test";
import { CommandRex } from "../../../src/session-start/command-rex.ts";
import { CommandRunnerSpy } from "../../helpers/command-runner-spy.ts";
import { EnvironmentStub } from "../../helpers/environment-stub.ts";
import { NamingPreferenceStub } from "../../helpers/naming-preference-stub.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("runs rex from Rex's bin folder with the Rex app's session naming", async () => {
  const { sut, runner } = makeSUT({ binDir: "/opt/rex/bin", agentsNameSessions: true });

  await sut.ask();

  expect(runner.messages[0]?.command).toBe("/opt/rex/bin/rex");
  expect(runner.messages[0]?.args).toContain("--feature-session-naming=true");
});

test("gives rex 1 second to answer", async () => {
  const { sut, runner } = makeSUT();

  await sut.ask();

  expect(runner.timeouts).toEqual([1000]);
});

test("answers with what rex's result means for the session naming it was made with", async () => {
  const { sut, runner } = makeSUT({ agentsNameSessions: true });
  runner.result = { kind: "exited", code: 0, output: "You're running in a Rex terminal.\n" };

  expect(await sut.ask()).toEqual({
    kind: "answer",
    text: "You're running in a Rex terminal.\n",
    agentsNameSessions: true,
  });
});

test("answers outside when omp runs outside Rex", async () => {
  const { sut } = makeSUT({ inside: false });

  expect(await sut.ask()).toEqual({ kind: "outside" });
});

test("runs nothing when omp runs outside Rex", async () => {
  const { sut, runner } = makeSUT({ inside: false });

  await sut.ask();

  expect(runner.messages).toEqual([]);
});

function makeSUT({ inside = true, binDir = undefined as string | undefined, agentsNameSessions = false } = {}) {
  const runner = new CommandRunnerSpy();
  const environment = new EnvironmentStub(inside, binDir);
  const naming = new NamingPreferenceStub(agentsNameSessions);
  const sut = new CommandRex(runner, environment, naming);
  trackForMemoryLeaks(sut, "CommandRex");
  trackForMemoryLeaks(runner, "CommandRunnerSpy");
  trackForMemoryLeaks(environment, "EnvironmentStub");
  trackForMemoryLeaks(naming, "NamingPreferenceStub");
  return { sut, runner };
}
