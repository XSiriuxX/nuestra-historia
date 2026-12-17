"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

export type FilaMedio = Record<string, unknown> & {
  lat?: number | null;
  lng?: number | null;
};

let avisadoSinColumnas = false;

/**
 * Inserta medios y, si la base todavía no tiene las columnas de ubicación,
 * reintenta sin ellas en vez de perder la subida entera.
 */
export async function insertarMedios(
  sb: SupabaseClient,
  filas: FilaMedio[],
): Promise<{ error: string | null; sinUbicacion: boolean }> {
  const { error } = await sb.from("media").insert(filas);
  if (!error) return { error: null, sinUbicacion: false };

  const faltanColumnas =
    /column .*(lat|lng).* does not exist/i.test(error.message) ||
    (error.code === "PGRST204" && /lat|lng/i.test(error.message));

  if (!faltanColumnas) return { error: error.message, sinUbicacion: false };

  const limpias = filas.map(({ lat: _lat, lng: _lng, ...resto }) => resto);
  const segundo = await sb.from("media").insert(limpias);
  if (segundo.error) return { error: segundo.error.message, sinUbicacion: false };

  const primera = !avisadoSinColumnas;
  avisadoSinColumnas = true;
  return { error: null, sinUbicacion: primera };
}
