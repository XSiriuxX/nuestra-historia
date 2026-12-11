import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export const haySupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/**
 * Cliente de servidor con sesion en cookies.
 * Devuelve null mientras no esten configuradas las variables de entorno,
 * para que la app siga funcionando con contenido de ejemplo.
 */
export async function supabaseServidor() {
  if (!haySupabase) return null;
  const almacen = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return almacen.getAll();
        },
        setAll(lista) {
          try {
            lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
          } catch {
            // Llamado desde un Server Component: el middleware ya refresca la sesion.
          }
        },
      },
    },
  );
}

/** El usuario autenticado, o null. Solo hay dos cuentas: la de ellos dos. */
export async function usuarioActual() {
  const sb = await supabaseServidor();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}
