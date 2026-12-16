import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Mantiene vivo el proyecto de Supabase.
 *
 * El plan gratuito pausa los proyectos tras 7 días sin una sola consulta.
 * Vercel llama a esta ruta una vez al día (ver vercel.json) y hace la
 * consulta más barata posible: contar filas de `settings` sin traer datos.
 *
 * Si existe la variable CRON_SECRET, se exige la cabecera que manda Vercel.
 * Si no existe, la ruta queda abierta: no devuelve nada sensible.
 */
export async function GET(peticion: Request) {
  const secreto = process.env.CRON_SECRET;
  if (secreto && peticion.headers.get("authorization") !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) {
    return NextResponse.json({ ok: false, motivo: "Supabase sin configurar" });
  }

  const sb = createClient(url, clave, { auth: { persistSession: false } });
  const { count, error } = await sb.from("settings").select("id", { count: "exact", head: true });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    filas: count ?? 0,
    cuando: new Date().toISOString(),
  });
}
