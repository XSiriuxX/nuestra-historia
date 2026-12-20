import type { Lugar } from "./types";

const RADIO_TIERRA = 6371000; // metros
const rad = (g: number) => (g * Math.PI) / 180;

/** Distancia en metros entre dos coordenadas. */
export function distancia(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA * Math.asin(Math.sqrt(s));
}

/** El lugar ya guardado más cercano a unas coordenadas, si está a menos de `metros`. */
export function lugarMasCercano(
  lat: number,
  lng: number,
  lugares: Lugar[],
  metros = 400,
): Lugar | null {
  let mejor: Lugar | null = null;
  let mejorDist = Infinity;
  for (const l of lugares) {
    const d = distancia(lat, lng, l.lat, l.lng);
    if (d < mejorDist) {
      mejor = l;
      mejorDist = d;
    }
  }
  return mejor && mejorDist <= metros ? mejor : null;
}

export type Punto = { id: string; lat: number; lng: number; fecha?: string | null };
export type Grupo = { lat: number; lng: number; puntos: Punto[] };

/**
 * Agrupa coordenadas que están cerca unas de otras.
 * Sirve para proponer "aquí hay 23 fotos, ¿le pones nombre a este sitio?".
 */
export function agrupar(puntos: Punto[], metros = 250): Grupo[] {
  const grupos: Grupo[] = [];
  for (const p of puntos) {
    const g = grupos.find((g) => distancia(g.lat, g.lng, p.lat, p.lng) <= metros);
    if (g) {
      g.puntos.push(p);
      // el centro se recalcula como media, así el grupo no se desplaza
      g.lat = g.puntos.reduce((s, q) => s + q.lat, 0) / g.puntos.length;
      g.lng = g.puntos.reduce((s, q) => s + q.lng, 0) / g.puntos.length;
    } else {
      grupos.push({ lat: p.lat, lng: p.lng, puntos: [p] });
    }
  }
  return grupos.sort((a, b) => b.puntos.length - a.puntos.length);
}

/** Pide a Photon (OpenStreetMap) un nombre para unas coordenadas. Puede fallar: es opcional. */
export async function nombrarCoordenadas(
  lat: number,
  lng: number,
): Promise<{ nombre: string; ciudad: string | null; pais: string | null } | null> {
  try {
    const r = await fetch(
      `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&lang=es&limit=1`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!r.ok) return null;
    const d = await r.json();
    const p = d?.features?.[0]?.properties;
    if (!p) return null;
    const nombre = p.name || [p.street, p.housenumber].filter(Boolean).join(" ") || p.city || p.county;
    if (!nombre) return null;
    return { nombre, ciudad: p.city ?? p.county ?? null, pais: p.country ?? null };
  } catch {
    return null;
  }
}

/** Kilómetros que suman los lugares visitados, uno detrás de otro por fecha. */
export function kilometrosDeLaRuta(lugares: Lugar[]): number {
  const ruta = lugares
    .filter((l) => l.visitado && Number.isFinite(Number(l.lat)) && Number.isFinite(Number(l.lng)))
    .sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""));

  let metros = 0;
  for (let i = 1; i < ruta.length; i++) {
    metros += distancia(
      Number(ruta[i - 1].lat),
      Number(ruta[i - 1].lng),
      Number(ruta[i].lat),
      Number(ruta[i].lng),
    );
  }
  return Math.round(metros / 1000);
}
