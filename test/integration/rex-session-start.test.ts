import { expect, test } from "bun:test";
import { rexSessionStartWith } from "../../src/rex-session-start.ts";
import { DEFAULT_STATUS_TEXTS } from "../../src/status/status-texts.ts";
import { OmpSpy } from "../helpers/omp-spy.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const SESSION_START = "You're running in a Rex terminal.\n";
const INSIDE_REX = { REX_BLOCK: "block:01a1", REX_BIN_DIR: "/opt/rex/bin" };
const SENT_VISIBLE_MILLISECONDS = 300_000;

test("sends Rex's session-start text to the main agent inside Rex", async () => {
  const { omp } = makeSUT(INSIDE_REX);

  const result = await omp.startMainAgent(["You are omp."]);

  expect(result).toStrictEqual({ systemPrompt: ["You are omp.", SESSION_START] });
});

test("leaves the main agent alone outside Rex", async () => {
  const { omp } = makeSUT({});

  const result = await omp.startMainAgent(["You are omp."]);

  expect({ result, ran: omp.ran }).toStrictEqual({ result: { systemPrompt: ["You are omp."] }, ran: [] });
});

test("shows what was sent with /rex-session-start", async () => {
  const { omp } = makeSUT(INSIDE_REX);

  await omp.runCommand("rex-session-start");

  expect(omp.notifications[0]).toContain(SESSION_START);
});

test("shows that the text is waiting for the first prompt when a session starts inside Rex", async () => {
  const { omp } = makeSUT(INSIDE_REX);

  await omp.startSession();

  expect(omp.statuses).toEqual(["rex → 1st prompt"]);
});

test("replaces the waiting status with the sent status on the first prompt", async () => {
  const { omp } = makeSUT(INSIDE_REX);

  await omp.startSession();
  await omp.startMainAgent(["You are omp."]);

  expect(omp.statuses).toEqual(["rex → 1st prompt", "rex ✓ armed"]);
});

test("clears the sent status once it has been visible for the set time", async () => {
  const { omp } = makeSUT(INSIDE_REX);

  await omp.startMainAgent(["You are omp."]);
  omp.elapse(SENT_VISIBLE_MILLISECONDS);

  expect(omp.statuses).toStrictEqual(["rex ✓ armed", undefined]);
});

test("shows the status texts it is given", async () => {
  const { omp } = makeSUT(INSIDE_REX, { waiting: "rex: hold on", sent: "rex ok", failed: "rex down:" });

  await omp.startSession();
  await omp.startMainAgent(["You are omp."]);

  expect(omp.statuses).toStrictEqual(["rex: hold on", "rex ok"]);
});

function makeSUT(variables: Record<string, string | undefined>, texts = DEFAULT_STATUS_TEXTS) {
  const omp = new OmpSpy(SESSION_START);
  rexSessionStartWith(omp, variables, SENT_VISIBLE_MILLISECONDS, texts);
  trackForMemoryLeaks(omp, "OmpSpy");
  return { omp };
}
