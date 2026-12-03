export interface StatusTexts {
  waiting: string;
  sent: string;
  failed: string;
}

export const DEFAULT_STATUS_TEXTS: StatusTexts = {
  waiting: "rex → 1st prompt",
  sent: "rex ✓ armed",
  failed: "rex ✗",
};
