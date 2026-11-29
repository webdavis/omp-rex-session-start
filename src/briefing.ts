export interface Briefing {
  promptFor(basePrompt: string | string[], isMainAgent: boolean): Promise<string[]>;
}
