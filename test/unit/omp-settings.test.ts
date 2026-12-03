import { expect, test } from "bun:test";
import { OmpSettings } from "../../src/omp-settings.ts";
import type { PluginSettingsStore } from "../../src/plugin-settings-store.ts";
import { trackForMemoryLeaks } from "../helpers/track-for-memory-leaks.ts";

test("reads this plugin's settings once, for the project it is given", async () => {
  const { sut, store } = makeSUT();

  await sut.resolve("/a/project");

  expect(store.messages).toEqual([["@webdavis/omp-rex-session-start", "/a/project"]]);
});

test("resolves the settings that are stored", async () => {
  const { sut, store } = makeSUT();
  store.holds({ sentVisibleFor: "30s", sentText: "rex ok" });

  const settings = await sut.resolve("/a/project");

  expect([settings.sentVisibleMilliseconds, settings.statusTexts.sent]).toEqual([30_000, "rex ok"]);
});

test("resolves the defaults when omp's settings cannot be read", async () => {
  const { sut, store } = makeSUT();
  store.cannotBeRead();

  expect(await sut.resolve("/a/project")).toEqual({
    sentVisibleMilliseconds: 300_000,
    statusTexts: { waiting: "rex → 1st prompt", sent: "rex ✓ armed", failed: "rex ✗" },
  });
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
