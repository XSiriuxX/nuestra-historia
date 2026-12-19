import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { CUBO, claveParaArchivo, clienteR2, hayR2, urlPublica } from "@/lib/r2";
import { usuarioActual } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Devuelve una URL firmada para subir UN archivo directamente a R2.
 * El archivo no pasa por el servidor: va del navegador a Cloudflare.
 */
export async function POST(peticion: Request) {
  const usuario = await usuarioActual();
  if (!usuario) {
    return NextResponse.json({ error: "Hay que iniciar sesión" }, { status: 401 });
  }

  if (!hayR2) {
    return NextResponse.json(
      { error: "Faltan las variables de entorno de Cloudflare R2" },
      { status: 500 },
    );
  }

  let cuerpo: { nombre?: string; contentType?: string };
  try {
    cuerpo = await peticion.json();
  } catch {
    return NextResponse.json({ error: "Petición mal formada" }, { status: 400 });
  }

  const nombre = (cuerpo.nombre ?? "").trim();
  const contentType = cuerpo.contentType ?? "application/octet-stream";

  if (!nombre) {
    return NextResponse.json({ error: "Falta el nombre del archivo" }, { status: 400 });
  }
  if (!/^(image|video|audio)\//.test(contentType)) {
    return NextResponse.json(
      { error: "Solo se aceptan imágenes, vídeos y audio" },
      { status: 400 },
    );
  }

  const clave = claveParaArchivo(nombre);

  const url = await getSignedUrl(
    clienteR2(),
    new PutObjectCommand({ Bucket: CUBO, Key: clave, ContentType: contentType }),
    { expiresIn: 600 },
  );

  return NextResponse.json({ url, clave, urlPublica: urlPublica(clave) });
}
