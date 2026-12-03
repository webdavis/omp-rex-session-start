import { expect, test } from "bun:test";
import type { RexAnswer } from "../../../src/session-start/rex-answer.ts";
import { RexSessionStartCommand } from "../../../src/command/rex-session-start-command.ts";
import { NamingPreferenceStub } from "../../helpers/naming-preference-stub.ts";
import { RexSpy } from "../../helpers/rex-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

const SESSION_START = "You're running in a Rex terminal.\n";

test("shows the session-start text the agent was sent", async () => {
  const { sut } = makeSUT({ kind: "answer", text: SESSION_START, agentsNameSessions: false });

  expect(await sut.text()).toContain(`rex-session-start: sent Rex's session-start text:\n\n${SESSION_START}`);
});

test("shows why no session-start text was sent", async () => {
  const { sut } = makeSUT({ kind: "failure", reason: "timed out" });

  expect(await sut.text()).toContain("rex-session-start: couldn't send Rex's session-start text: timed out");
});

test("shows that nothing is sent outside Rex", async () => {
  const { sut } = makeSUT({ kind: "outside" });

  expect(await sut.text()).toContain("rex-session-start: omp isn't running in a Rex pane, so nothing was sent");
});

test("shows that the session-start text was made with session naming on", async () => {
  const { sut } = makeSUT({ kind: "answer", text: SESSION_START, agentsNameSessions: true }, false);

  expect(await sut.text()).toContain("Session naming: on");
});

test("shows that the session-start text was made with session naming off", async () => {
  const { sut } = makeSUT({ kind: "answer", text: SESSION_START, agentsNameSessions: false }, true);

  expect(await sut.text()).toContain("Session naming: off");
});

test("shows that session naming is now on when nothing was sent", async () => {
  const { sut } = makeSUT({ kind: "outside" }, true);

  expect(await sut.text()).toContain("Session naming: on");
});

test("shows that session naming is now off when sending failed", async () => {
  const { sut } = makeSUT({ kind: "failure", reason: "timed out" }, false);

  expect(await sut.text()).toContain("Session naming: off");
});

function makeSUT(answer: RexAnswer, agentsNameSessions = false) {
  const rex = new RexSpy([answer]);
  const naming = new NamingPreferenceStub(agentsNameSessions);
  const sut = new RexSessionStartCommand(rex, naming);
  trackForMemoryLeaks(sut, "RexSessionStartCommand");
  trackForMemoryLeaks(rex, "RexSpy");
  trackForMemoryLeaks(naming, "NamingPreferenceStub");
  return { sut };
}
