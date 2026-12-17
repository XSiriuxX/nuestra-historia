"use client";

export type DatosFoto = {
  /** Latitud en grados, si la foto la trae. */
  lat: number | null;
  lng: number | null;
  /** Fecha en que se tomó la foto, en formato YYYY-MM-DD. */
  fecha: string | null;
};

function aFecha(d: unknown): string | null {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return null;
  const a = d.getFullYear();
  if (a < 1990 || a > 2100) return null;
  // La hora del EXIF es local a la cámara, así que se usa tal cual
  return `${a}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Lee del archivo original la ubicación y la fecha reales de la foto.
 *
 * Importante: hay que llamarla ANTES de comprimir, porque al redibujar la
 * imagen en un canvas se pierde todo el EXIF.
 */
export async function leerExif(archivo: File): Promise<DatosFoto> {
  const vacio: DatosFoto = { lat: null, lng: null, fecha: null };
  if (!archivo.type.startsWith("image/")) return vacio;

  try {
    const { default: exifr } = await import("exifr");
    const datos = await exifr.parse(archivo, {
      tiff: true,
      gps: true,
      pick: ["DateTimeOriginal", "CreateDate", "ModifyDate", "latitude", "longitude"],
    });
    if (!datos) return vacio;

    const lat = typeof datos.latitude === "number" ? datos.latitude : null;
    const lng = typeof datos.longitude === "number" ? datos.longitude : null;
    const valida = lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

    return {
      lat: valida ? Number(lat.toFixed(6)) : null,
      lng: valida ? Number(lng!.toFixed(6)) : null,
      fecha: aFecha(datos.DateTimeOriginal ?? datos.CreateDate ?? datos.ModifyDate),
    };
  } catch {
    return vacio;
  }
}
