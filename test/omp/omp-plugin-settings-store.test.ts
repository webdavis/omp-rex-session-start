import { expect, test } from "bun:test";
import { OmpPluginSettingsStore } from "../../src/infrastructure/omp-plugin-settings-store.ts";

const LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST = 5_000;
const A_PROJECT_WITHOUT_SETTINGS = import.meta.dir;

test(
  "read answers the settings omp has saved for a plugin",
  async () => {
    const sut = makeSUT();

    expect(await sut.read("@webdavis/omp-rex-session-start", A_PROJECT_WITHOUT_SETTINGS)).toEqual({
      sentVisibleFor: 2,
    });
  },
  LOADING_OMP_TAKES_LONGER_THAN_A_UNIT_TEST,
);

function makeSUT() {
  return new OmpPluginSettingsStore();
}
