export interface Briefing {
  promptFor(basePrompt: string[], isMainAgent: boolean): Promise<string[]>;
}
