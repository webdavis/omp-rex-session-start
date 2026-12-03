import type { Outcome } from "../session-start/outcome.ts";

export type StatusChange = { kind: "ignore" } | { kind: "replace"; hideAfterMilliseconds: number | undefined };

export function statusChangeFor(
  outcome: Outcome,
  previous: Outcome | undefined,
  visibleMilliseconds: number,
): StatusChange {
  if (outcome === "sent" && previous === "sent") return { kind: "ignore" };
  return { kind: "replace", hideAfterMilliseconds: outcome === "sent" ? visibleMilliseconds : undefined };
}
