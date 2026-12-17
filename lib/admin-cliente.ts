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
