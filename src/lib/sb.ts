import type { SupabaseClient } from "@supabase/supabase-js";
import { BRAND } from "../config";

let client: Promise<SupabaseClient | null> | null = null;
/** Lazily loads supabase-js only on pages that need it. Returns null if not configured. */
export function sb(): Promise<SupabaseClient | null> {
  if (!client) {
    client = BRAND.supabase.url && BRAND.supabase.key
      ? import("@supabase/supabase-js").then(({ createClient }) =>
          createClient(BRAND.supabase.url, BRAND.supabase.key, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
          }),
        ).catch(() => null)
      : Promise.resolve(null);
  }
  return client;
}

export async function currentUser() {
  const c = await sb();
  if (!c) return null;
  const { data } = await c.auth.getSession();
  return data.session?.user ?? null;
}

export async function isAdmin(): Promise<boolean> {
  const c = await sb();
  if (!c) return false;
  const { data, error } = await c.rpc("is_admin");
  return !error && data === true;
}
