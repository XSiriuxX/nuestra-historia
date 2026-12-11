"use client";

import { createBrowserClient } from "@supabase/ssr";

export const haySupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Cliente de navegador. Devuelve null si todavia no hay credenciales. */
export function supabaseNavegador() {
  if (!haySupabase) return null;
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
