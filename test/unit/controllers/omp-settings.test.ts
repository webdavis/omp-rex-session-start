import { expect, test } from "bun:test";
import { OmpSettings } from "../../../src/controllers/omp-settings.ts";
import { PluginSettingsStoreSpy } from "../../helpers/plugin-settings-store-spy.ts";
import { trackForMemoryLeaks } from "../../helpers/track-for-memory-leaks.ts";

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

function makeSUT() {
  const store = new PluginSettingsStoreSpy();
  const sut = new OmpSettings(store);
  trackForMemoryLeaks(sut, "OmpSettings");
  trackForMemoryLeaks(store, "PluginSettingsStoreSpy");
  return { sut, store };
}
