import { createClient } from "@supabase/supabase-js";

/** Cliente com service role — só no servidor, ignora RLS. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Configure SUPABASE_SERVICE_ROLE_KEY no .env.local (chave secret do Supabase).",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}