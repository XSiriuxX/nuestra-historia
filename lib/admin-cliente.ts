"use client";

import { toast } from "sonner";
import { supabaseNavegador } from "./supabase/client";

/** Guarda cambios en una fila. Devuelve true si fue bien. */
export async function actualizarFila(
  tabla: string,
  id: string,
  campos: Record<string, unknown>,
): Promise<boolean> {
  const sb = supabaseNavegador();
  if (!sb) {
    toast.error("Falta configurar Supabase");
    return false;
  }
  const { error } = await sb.from(tabla).update(campos).eq("id", id);
  if (error) {
    toast.error(error.message);
    return false;
  }
  return true;
}

/** Aplica los mismos campos a varias filas de una vez. */
export async function actualizarVarias(
  tabla: string,
  ids: string[],
  campos: Record<string, unknown>,
): Promise<boolean> {
  const sb = supabaseNavegador();
  if (!sb) {
    toast.error("Falta configurar Supabase");
    return false;
  }
  const { error } = await sb.from(tabla).update(campos).in("id", ids);
  if (error) {
    toast.error(error.message);
    return false;
  }
  return true;
}

export async function borrarFilas(tabla: string, ids: string[]): Promise<boolean> {
  const sb = supabaseNavegador();
  if (!sb) {
    toast.error("Falta configurar Supabase");
    return false;
  }
  const { error } = await sb.from(tabla).delete().in("id", ids);
  if (error) {
    toast.error(error.message);
    return false;
  }
  return true;
}

/** Borra los archivos de R2 además de las filas. Las claves vacías se ignoran. */
export async function borrarArchivos(claves: (string | null | undefined)[]) {
  const limpias = claves.filter((c): c is string => Boolean(c));
  if (limpias.length === 0) return;
  try {
    await fetch("/api/medios/borrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claves: limpias }),
    });
  } catch {
    toast.message("Las fotos se quitaron de la app", {
      description: "Los archivos siguen en R2; se pueden borrar desde Cloudflare.",
    });
  }
}

/**
 * Deja un momento con exactamente estas fotos: las que faltan se le añaden
 * y las que sobran se le quitan (sin borrarlas, solo se desenganchan).
 */
export async function ligarFotos(momentId: string, ids: string[]): Promise<boolean> {
  const sb = supabaseNavegador();
  if (!sb) {
    toast.error("Falta configurar Supabase");
    return false;
  }

  const { data, error } = await sb.from("media").select("id").eq("moment_id", momentId);
  if (error) {
    toast.error(error.message);
    return false;
  }

  const antes = new Set((data ?? []).map((m) => m.id as string));
  const sumadas = ids.filter((id) => !antes.has(id));
  const quitadas = [...antes].filter((id) => !ids.includes(id));

  if (sumadas.length > 0 && !(await actualizarVarias("media", sumadas, { moment_id: momentId })))
    return false;
  if (quitadas.length > 0 && !(await actualizarVarias("media", quitadas, { moment_id: null })))
    return false;

  const partes = [
    sumadas.length > 0 && `${sumadas.length} añadida${sumadas.length === 1 ? "" : "s"}`,
    quitadas.length > 0 && `${quitadas.length} quitada${quitadas.length === 1 ? "" : "s"}`,
  ].filter(Boolean);
  if (partes.length > 0) toast.success(partes.join(" y "));
  return true;
}
