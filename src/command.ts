export interface Command {
  text(): Promise<string>;
}
