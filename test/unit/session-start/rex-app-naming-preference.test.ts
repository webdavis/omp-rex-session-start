import { expect, test } from "bun:test";
import { RexAppNamingPreference } from "../../../src/session-start/rex-app-naming-preference.ts";
import { CommandRunnerSpy } from "../../helpers/command-runner-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

test("reads the Rex app's session naming setting", async () => {
  const { sut, runner } = makeSUT();

  await sut.agentsNameSessions();

  expect(runner.messages).toEqual([
    { command: "defaults", args: ["read", "com.superlogical.rex", "rex.agents.names-sessions"] },
  ]);
});

test("gives the Rex app's setting 1 second to be read", async () => {
  const { sut, runner } = makeSUT();

  await sut.agentsNameSessions();

  expect(runner.timeouts).toEqual([1000]);
});

test("agents name sessions when the Rex app's setting is 1", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 0, output: "1\n" };

  expect(await sut.agentsNameSessions()).toBe(true);
});

test("agents don't name sessions when the Rex app's setting is 0", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 0, output: "0\n" };

  expect(await sut.agentsNameSessions()).toBe(false);
});

test("agents don't name sessions when the Rex app's setting is missing", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 1, output: "" };

  expect(await sut.agentsNameSessions()).toBe(false);
});

test("agents don't name sessions when the Rex app's setting is neither 0 nor 1", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "exited", code: 0, output: "yes\n" };

  expect(await sut.agentsNameSessions()).toBe(false);
});

test("agents don't name sessions when the defaults command isn't there", async () => {
  const { sut, runner } = makeSUT();
  runner.result = { kind: "not found" };

  expect(await sut.agentsNameSessions()).toBe(false);
});

function makeSUT() {
  const runner = new CommandRunnerSpy();
  const sut = new RexAppNamingPreference(runner);
  trackForMemoryLeaks(sut, "RexAppNamingPreference");
  trackForMemoryLeaks(runner, "CommandRunnerSpy");
  return { sut, runner };
}
