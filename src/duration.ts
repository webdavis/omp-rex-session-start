const MILLISECONDS_IN: Record<string, number> = { s: 1_000 };

export function millisecondsIn(text: string): number | undefined {
  const compact = text.trim();
  const [, amount, unit] = compact.match(/^(\d+(?:\.\d+)?)([s])$/) ?? [];
  return unit === undefined ? undefined : Number(amount) * MILLISECONDS_IN[unit];
}
