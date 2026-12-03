import { expect, test } from "bun:test";
import { OmpSettings } from "../../src/omp-settings.ts";
import type { PluginSettingsStore } from "../../src/plugin-settings-store.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

const FIVE_MINUTES = 300_000;

test("the sent status is visible for 5 minutes when no time is set", async () => {
  const { sut } = makeSUT();

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("reads this plugin's settings once, for the project it is given", async () => {
  const { sut, store } = makeSUT();

  await sut.resolve("/a/project");

  expect(store.messages).toEqual([["@webdavis/omp-rex-session-start", "/a/project"]]);
});

test("the sent status is visible for the minutes that are set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: 2 });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(120_000);
});

test("the sent status is visible for 5 minutes when the time that is set is not a number", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "soon" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("the sent status is visible for 5 minutes when the time that is set is not above zero", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: 0 });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("the sent status is visible for 5 minutes when omp's settings cannot be read", async () => {
  const { sut, store } = makeSUT();
  store.cannotBeRead();

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(FIVE_MINUTES);
});

test("the status texts are the defaults when none is set", async () => {
  const { sut } = makeSUT();

  expect((await sut.resolve("/a/project")).statusTexts).toEqual({
    waiting: "rex → 1st prompt",
    sent: "rex ✓ armed",
    failed: "rex ✗",
  });
});

test("the waiting text is the one that is set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ waitingText: "rex: hold on" });

  expect((await sut.resolve("/a/project")).statusTexts.waiting).toBe("rex: hold on");
});

test("the sent text is the one that is set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentText: "rex ok" });

  expect((await sut.resolve("/a/project")).statusTexts.sent).toBe("rex ok");
});

test("the failed text is the one that is set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ failedText: "rex down:" });

  expect((await sut.resolve("/a/project")).statusTexts.failed).toBe("rex down:");
});

test("a status text that is not text gives its default", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentText: 5 });

  expect((await sut.resolve("/a/project")).statusTexts.sent).toBe("rex ✓ armed");
});

test("a blank status text gives its default", async () => {
  const { sut, store } = makeSUT();
  store.holds({ waitingText: "  " });

  expect((await sut.resolve("/a/project")).statusTexts.waiting).toBe("rex → 1st prompt");
});

test("the status texts are the defaults when omp's settings cannot be read", async () => {
  const { sut, store } = makeSUT();
  store.cannotBeRead();

  expect((await sut.resolve("/a/project")).statusTexts.sent).toBe("rex ✓ armed");
});

test("the sent status is visible for the seconds that are set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "30s" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(30_000);
});

test("the sent status is visible for the minutes that are set, written with their unit", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "2m" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(120_000);
});

test("the sent status is visible for the hours that are set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "1h" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(3_600_000);
});

test("the sent status is visible for the days that are set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "1d" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(86_400_000);
});

test("the sent status is visible for the sum of the units that are set", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "1h30m" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(5_400_000);
});

test("the sent status is visible for that many minutes when the time has no unit", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "2" });

  expect((await sut.resolve("/a/project")).sentVisibleMilliseconds).toBe(120_000);
});

class PluginSettingsStoreSpy implements PluginSettingsStore {
  readonly messages: string[][] = [];
  private stored: Record<string, unknown> = {};
  private unreadable = false;

  async read(plugin: string, cwd: string): Promise<Record<string, unknown>> {
    this.messages.push([plugin, cwd]);
    if (this.unreadable) throw new Error("omp's settings cannot be read");
    return this.stored;
  }

  holds(settings: Record<string, unknown>): void {
    this.stored = settings;
  }

  cannotBeRead(): void {
    this.unreadable = true;
  }
}

function makeSUT() {
  const store = new PluginSettingsStoreSpy();
  const sut = new OmpSettings(store);
  trackForMemoryLeaks(sut, "OmpSettings");
  trackForMemoryLeaks(store, "PluginSettingsStoreSpy");
  return { sut, store };
}
