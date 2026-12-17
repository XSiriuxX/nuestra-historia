import { NextResponse } from "next/server";
import { borrarDeR2, hayR2 } from "@/lib/r2";
import { usuarioActual } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Borra de Cloudflare R2 los archivos de unos medios.
 * La fila de la base la borra el navegador; aquí solo se va el archivo.
 */
export async function POST(peticion: Request) {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ error: "Hay que iniciar sesión" }, { status: 401 });
  if (!hayR2) return NextResponse.json({ error: "Falta configurar R2" }, { status: 500 });

  let cuerpo: { claves?: unknown };
  try {
    cuerpo = await peticion.json();
  } catch {
    return NextResponse.json({ error: "Petición mal formada" }, { status: 400 });
  }

  const claves = Array.isArray(cuerpo.claves)
    ? cuerpo.claves.filter((c): c is string => typeof c === "string" && c.length > 0).slice(0, 200)
    : [];

  if (claves.length === 0) return NextResponse.json({ borradas: 0 });

  const resultados = await Promise.allSettled(claves.map((c) => borrarDeR2(c)));
  const borradas = resultados.filter((r) => r.status === "fulfilled").length;

  return NextResponse.json({ borradas, fallidas: claves.length - borradas });
}
