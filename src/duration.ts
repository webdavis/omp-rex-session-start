const MILLISECONDS_IN: Record<string, number> = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 };

export function millisecondsIn(text: string): number | undefined {
  const compact = text.trim();
  const [, amount, unit] = compact.match(/^(\d+(?:\.\d+)?)([smhd])$/) ?? [];
  return unit === undefined ? undefined : Number(amount) * MILLISECONDS_IN[unit];
}
