import { NextResponse } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";

/** Vuelta del enlace mágico del correo. */
export async function GET(peticion: Request) {
  const { searchParams, origin } = new URL(peticion.url);
  const codigo = searchParams.get("code");
  const destino = searchParams.get("next") ?? "/admin";

  if (codigo) {
    const sb = await supabaseServidor();
    if (sb) {
      const { error } = await sb.auth.exchangeCodeForSession(codigo);
      if (!error) return NextResponse.redirect(`${origin}${destino}`);
    }
  }

  return NextResponse.redirect(`${origin}/admin?error=1`);
}
