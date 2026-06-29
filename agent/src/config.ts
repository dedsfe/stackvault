type AgentConfig = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  STACKVAULT_AGENT_WORKDIR: string;
  CODEX_COMMAND: string;
  POLL_INTERVAL_MS: number;
};

export type { AgentConfig };

export function loadConfig(): AgentConfig {
  const SUPABASE_URL = requireEnv("SUPABASE_URL");
  const SUPABASE_SERVICE_ROLE_KEY = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

  return {
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    STACKVAULT_AGENT_WORKDIR:
      process.env.STACKVAULT_AGENT_WORKDIR?.trim() || "~/StackVault/jobs",
    CODEX_COMMAND: process.env.CODEX_COMMAND?.trim() || "codex exec",
    POLL_INTERVAL_MS: parsePositiveInt(process.env.POLL_INTERVAL_MS, 5000),
  };
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
