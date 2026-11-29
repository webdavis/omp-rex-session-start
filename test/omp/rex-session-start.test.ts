import { expect, test } from "bun:test";
import type { ExecOptions, ExecResult } from "@oh-my-pi/pi-coding-agent";
import { rexSessionStartWith } from "../../src/rex-session-start.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const SESSION_START = "You're running in a Rex terminal.\n";
const INSIDE_REX = { REX_BLOCK: "block:01a1", REX_BIN_DIR: "/opt/rex/bin" };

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

class OmpFake {
  ran: string[] = [];
  private beforeAgentStart: ((event: object, ctx: object) => Promise<unknown>) | undefined;
  private readonly ui = { setStatus: () => {}, notify: () => {} };

  exec = async (command: string, _args: string[], _options?: ExecOptions): Promise<ExecResult> => {
    this.ran.push(command);
    const stdout = command === "defaults" ? "0\n" : SESSION_START;
    return { stdout, stderr: "", code: 0, killed: false };
  };

  on = (event: string, handler: (event: object, ctx: object) => Promise<unknown>): void => {
    if (event === "before_agent_start") this.beforeAgentStart = handler;
  };

  registerCommand = (): void => {};

  startMainAgent(systemPrompt: string[]): Promise<unknown> {
    return this.beforeAgentStart!({ systemPrompt }, { agent: { kind: "main" }, ui: this.ui });
  }
}

function makeSUT(variables: Record<string, string | undefined>) {
  const omp = new OmpFake();
  rexSessionStartWith(omp, variables);
  trackForMemoryLeaks(omp, "OmpFake");
  return { omp };
}
