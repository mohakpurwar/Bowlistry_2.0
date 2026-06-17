import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || SUPABASE_URL.includes("YOUR_PROJECT_ID")) {
  console.warn("⚠️  VITE_SUPABASE_URL not set — auth features will not work. Copy .env.example → .env and fill in your keys.");
}

export const supabase = createClient(
  SUPABASE_URL      || "https://placeholder.supabase.co",
  SUPABASE_ANON_KEY || "placeholder-key",
  {
    auth: {
      autoRefreshToken:    true,
      persistSession:      true,
      detectSessionInUrl:  true,        // required for OAuth callback
      storageKey:          "bwl_session",
    },
  }
);
