import { createClient } from "@supabase/supabase-js";
export function createSupabaseClient(config) {
    return createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY);
}
