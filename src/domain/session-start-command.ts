const SESSION_START_FOR_OMP = ["__internal", "session-start", "--agent", "omp"];

export interface SessionStartCommand {
  command: string;
  args: string[];
}

export function sessionStartCommandFor(binDir: string | undefined, agentsNameSessions: boolean): SessionStartCommand {
  return {
    command: binDir ? `${binDir}/rex` : "rex",
    args: [...SESSION_START_FOR_OMP, `--feature-session-naming=${agentsNameSessions}`],
  };
}
