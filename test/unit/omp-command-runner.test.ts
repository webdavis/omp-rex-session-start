import { expect, test } from "bun:test";
import type { ExecOptions, ExecResult } from "@oh-my-pi/pi-coding-agent";
import { OmpCommandRunner } from "../../src/omp-command-runner.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("passes the command and its arguments to omp", async () => {
  const { sut, omp } = makeSUT();

  await sut.run("rex", ["__internal", "session-start"], 1000);

  expect(omp.messages).toEqual([{ command: "rex", args: ["__internal", "session-start"] }]);
});

test("passes the timeout to omp", async () => {
  const { sut, omp } = makeSUT();

  await sut.run("rex", [], 1000);

  expect(omp.timeouts).toEqual([1000]);
});

test("returns the exit code", async () => {
  const { sut, omp } = makeSUT();
  omp.result = { stdout: "", stderr: "", code: 3, killed: false };

  const result = await sut.run("rex", [], 1000);

  expect(result).toMatchObject({ kind: "exited", code: 3 });
});

test("returns the output", async () => {
  const { sut, omp } = makeSUT();
  omp.result = { stdout: "You're running in a Rex terminal.\n", stderr: "", code: 0, killed: false };

  const result = await sut.run("rex", [], 1000);

  expect(result).toMatchObject({ kind: "exited", output: "You're running in a Rex terminal.\n" });
});

test("reports a command omp killed for running too long as timed out", async () => {
  const { sut, omp } = makeSUT();
  omp.result = { stdout: "", stderr: "", code: -1, killed: true };

  const result = await sut.run("rex", [], 1000);

  expect(result).toEqual({ kind: "timed out" });
});

test("reports a command that doesn't exist as not found", async () => {
  const { sut, omp } = makeSUT();
  omp.error = Object.assign(new Error("no such file or directory"), { code: "ENOENT" });

  const result = await sut.run("/nowhere/rex", [], 1000);

  expect(result).toEqual({ kind: "not found" });
});

test("reports any other error from omp as failed", async () => {
  const { sut, omp } = makeSUT();
  omp.error = Object.assign(new Error("permission denied"), { code: "EACCES" });

  const result = await sut.run("rex", [], 1000);

  expect(result).toEqual({ kind: "failed" });
});

class OmpExecSpy {
  messages: { command: string; args: string[] }[] = [];
  timeouts: (number | undefined)[] = [];
  result: ExecResult = { stdout: "", stderr: "", code: 0, killed: false };
  error: Error | undefined;

  exec = async (command: string, args: string[], options?: ExecOptions): Promise<ExecResult> => {
    this.messages.push({ command, args });
    this.timeouts.push(options?.timeout);
    if (this.error) throw this.error;
    return this.result;
  };
}

function makeSUT() {
  const omp = new OmpExecSpy();
  const sut = new OmpCommandRunner(omp.exec);
  trackForMemoryLeaks(sut, "OmpCommandRunner");
  trackForMemoryLeaks(omp, "OmpExecSpy");
  return { sut, omp };
}
