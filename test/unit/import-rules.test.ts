import { expect, test } from "bun:test";
import { Glob } from "bun";
import { basename, dirname, join, relative, resolve } from "node:path";

const srcDir = resolve(import.meta.dir, "../../src");
const importPattern =
  /(?:\bimport|\bexport)\s+(?:type\s+)?[^"'`;]*?\bfrom\s*["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)|\bimport\s+["']([^"']+)["']/g;
const adapterPrefixes = ["omp-", "system-", "process-"];

const files = [...new Glob("**/*.ts").scanSync(srcDir)].sort();
const sources = new Map(
  await Promise.all(files.map(async (file) => [file, await Bun.file(join(srcDir, file)).text()] as const)),
);

function importsOf(source: string): string[] {
  return [...source.matchAll(importPattern)].map((match) => match[1] ?? match[2] ?? match[3]!);
}

function featureOf(file: string): string | undefined {
  const parts = file.split("/");
  return parts.length > 1 ? parts[0] : undefined;
}

test("no two feature folders import each other", () => {
  const edges = new Map<string, Map<string, string>>();
  for (const [file, source] of sources) {
    const from = featureOf(file);
    if (!from) continue;
    for (const specifier of importsOf(source)) {
      if (!specifier.startsWith(".")) continue;
      const target = relative(srcDir, resolve(srcDir, dirname(file), specifier));
      const to = featureOf(target);
      if (!to || to === from) continue;
      const targets = edges.get(from) ?? new Map<string, string>();
      if (!targets.has(to)) targets.set(to, `${file} -> ${target}`);
      edges.set(from, targets);
    }
  }

  const cycles: string[] = [];
  const findCycle = (path: string[]) => {
    for (const next of edges.get(path.at(-1)!)?.keys() ?? []) {
      if (next === path[0]) {
        const steps = path.map(
          (feature, i) =>
            `${feature} -> ${path[i + 1] ?? path[0]} (${edges.get(feature)!.get(path[i + 1] ?? path[0]!)})`,
        );
        cycles.push(steps.join(", "));
      } else if (!path.includes(next) && next > path[0]!) {
        findCycle([...path, next]);
      }
    }
  };
  for (const feature of edges.keys()) findCycle([feature]);

  expect(cycles).toEqual([]);
});

test("only the entry point and the adapters touch omp, Bun, Node or the process", () => {
  const violations = [...sources]
    .filter(([file]) => file.includes("/") && !adapterPrefixes.some((prefix) => basename(file).startsWith(prefix)))
    .flatMap(([file, source]) => [
      ...importsOf(source)
        .filter((specifier) => /^(@oh-my-pi\/|node:|bun:|bun$)/.test(specifier))
        .map((specifier) => `${file} imports ${specifier}`),
      ...(source.includes("process.") ? [`${file} mentions process.`] : []),
    ]);

  expect(violations).toEqual([]);
});
