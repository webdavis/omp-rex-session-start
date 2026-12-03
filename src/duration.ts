const MILLISECONDS_IN: Record<string, number> = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 };

export function millisecondsIn(text: string): number | undefined {
  const compact = text.trim();
  if (/^\d+(?:\.\d+)?$/.test(compact)) return Number(compact) * MILLISECONDS_IN.m;
  if (!/^(\d+(?:\.\d+)?[smhd])+$/.test(compact)) return undefined;
  let total = 0;
  for (const [, amount, unit] of compact.matchAll(/(\d+(?:\.\d+)?)([smhd])/g)) {
    total += Number(amount) * MILLISECONDS_IN[unit];
  }
  return total;
}
