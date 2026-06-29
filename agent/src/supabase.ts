import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types.js";
import type { AgentConfig } from "./config.js";

export function createSupabaseClient(config: AgentConfig) {
  return createClient<Database>(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY);
}
