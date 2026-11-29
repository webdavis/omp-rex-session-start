import { expect, test } from "bun:test";
import { CommandRex } from "../../src/command-rex.ts";
import type { Environment } from "../../src/environment.ts";
import type { NamingPreference } from "../../src/naming-preference.ts";
import { CommandRunnerSpy } from "../helpers/command-runner-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("asks rex for its omp session-start text inside Rex", async () => {
  const { sut, runner } = makeSUT();

  await sut.ask();

  expect(runner.messages[0]?.command).toBe("rex");
  expect(runner.messages[0]?.args.slice(0, 4)).toEqual(["__internal", "session-start", "--agent", "omp"]);
});

test("tells rex agents don't name sessions when the Rex app's setting is off", async () => {
  const { sut, runner } = makeSUT({ agentsNameSessions: false });

  await sut.ask();

  expect(runner.messages[0]?.args).toContain("--feature-session-naming=false");
});

test("tells rex agents name sessions when the Rex app's setting is on", async () => {
  const { sut, runner } = makeSUT({ agentsNameSessions: true });

  await sut.ask();

  expect(runner.messages[0]?.args).toContain("--feature-session-naming=true");
});

test("runs rex from Rex's bin folder when it's set", async () => {
  const { sut, runner } = makeSUT({ binDir: "/opt/rex/bin" });

  await sut.ask();

  expect(runner.messages[0]?.command).toBe("/opt/rex/bin/rex");
});

test("gives rex 1 second to answer", async () => {
  const { sut, runner } = makeSUT();

  await sut.ask();

  expect(runner.timeouts).toEqual([1000]);
});

test("answers with rex's session-start text", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 0, output: "You're running in a Rex terminal.\n" };

  expect(await sut.ask()).toEqual({ kind: "answer", text: "You're running in a Rex terminal.\n" });
});

test("reports rex exiting with an error as rex failed", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 1, output: "" };

  expect(await sut.ask()).toEqual({ kind: "failure", reason: "rex failed" });
});

test("reports an empty answer from rex as rex failed", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 0, output: " \n" };

  expect(await sut.ask()).toEqual({ kind: "failure", reason: "rex failed" });
});

test("reports a missing rex as rex not found", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "not found" };

  expect(await sut.ask()).toEqual({ kind: "failure", reason: "rex not found" });
});

test("reports rex taking too long as timed out", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "timed out" };

  expect(await sut.ask()).toEqual({ kind: "failure", reason: "timed out" });
});

test("reports an error running rex as rex failed", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "failed" };

  expect(await sut.ask()).toEqual({ kind: "failure", reason: "rex failed" });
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

class EnvironmentStub implements Environment {
  constructor(
    private readonly inside: boolean,
    private readonly binDir: string | undefined,
  ) {}

  isInsideRex(): boolean {
    return this.inside;
  }

  rexBinDir(): string | undefined {
    return this.binDir;
  }
}

class NamingPreferenceStub implements NamingPreference {
  constructor(private readonly agentsName: boolean) {}

  async agentsNameSessions(): Promise<boolean> {
    return this.agentsName;
  }
}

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
