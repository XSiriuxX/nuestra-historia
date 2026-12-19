"use client";

import { useEffect, useState } from "react";
import { Search, TriangleAlert } from "lucide-react";
import { nombrarCoordenadas } from "@/lib/geo";
import { Etiqueta } from "./Campos";

type Hallazgo = {
  nombre: string;
  ciudad: string | null;
  pais: string | null;
  lat: number;
  lng: number;
};

/** Busca un sitio por su nombre en OpenStreetMap y devuelve sus coordenadas. */
async function buscar(texto: string): Promise<Hallazgo[]> {
  try {
    const r = await fetch(
      `https://photon.komoot.io/api?q=${encodeURIComponent(texto)}&lang=es&limit=5`,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!r.ok) return [];
    const d = await r.json();
    return (d?.features ?? [])
      .map((f: { properties?: Record<string, string>; geometry?: { coordinates?: number[] } }) => {
        const c = f.geometry?.coordinates;
        const p = f.properties ?? {};
        if (!c || c.length < 2) return null;
        return {
          // Photon devuelve [lng, lat]: en este orden y no al revés
          lng: Number(c[0]),
          lat: Number(c[1]),
          nombre: p.name || p.street || p.city || texto,
          ciudad: p.city ?? p.county ?? null,
          pais: p.country ?? null,
        };
      })
      .filter(Boolean) as Hallazgo[];
  } catch {
    return [];
  }
}

/**
 * Dos cosas: buscar un sitio por su nombre, y decir en voz alta dónde caen
 * las coordenadas que hay puestas. Lo segundo es lo que delata un lat/lng
 * cambiado de sitio o un signo menos perdido.
 */
export default function BuscadorLugar({
  lat,
  lng,
  alElegir,
}: {
  lat: number | null;
  lng: number | null;
  alElegir: (h: Hallazgo) => void;
}) {
  const [texto, setTexto] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [resultados, setResultados] = useState<Hallazgo[] | null>(null);
  // Se guarda junto a las coordenadas que lo produjeron: así, mientras se
  // consulta uno nuevo, no se enseña el sitio del anterior.
  const [donde, setDonde] = useState<{ clave: string; texto: string } | null>(null);

  const validas = lat !== null && lng !== null && !Number.isNaN(lat) && !Number.isNaN(lng);
  const clave = validas ? `${lat},${lng}` : null;

  useEffect(() => {
    if (!clave || lat === null || lng === null) return;
    let vivo = true;
    void nombrarCoordenadas(lat, lng).then((r) => {
      if (!vivo) return;
      setDonde({
        clave,
        texto: r ? [r.nombre, r.ciudad, r.pais].filter(Boolean).join(", ") : "en medio del mar",
      });
    });
    return () => {
      vivo = false;
    };
  }, [clave, lat, lng]);

  const sitio = donde && donde.clave === clave ? donde.texto : null;

  return (
    <div className="space-y-2">
      <Etiqueta>Buscar el sitio por su nombre</Etiqueta>

      <div className="flex gap-2">
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={async (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (!texto.trim()) return;
            setBuscando(true);
            setResultados(await buscar(texto.trim()));
            setBuscando(false);
          }}
          placeholder="Parque Kennedy, Miraflores"
          className="w-full rounded-xl border border-borde bg-marfil px-3.5 py-2.5 text-[15px] text-tinta outline-none focus:border-rosa"
        />
        <button
          type="button"
          disabled={buscando || !texto.trim()}
          onClick={async () => {
            setBuscando(true);
            setResultados(await buscar(texto.trim()));
            setBuscando(false);
          }}
          className="shrink-0 rounded-xl border border-borde bg-arena px-4 text-tinta-suave active:opacity-80 disabled:opacity-50"
          aria-label="Buscar"
        >
          <Search size={16} />
        </button>
      </div>

      {resultados !== null && resultados.length === 0 && !buscando && (
        <p className="text-[11px] text-tinta-suave">No encontré ese sitio. Prueba con la ciudad.</p>
      )}

      {resultados && resultados.length > 0 && (
        <ul className="space-y-1.5">
          {resultados.map((h) => (
            <li key={`${h.lat},${h.lng}`}>
              <button
                type="button"
                onClick={() => {
                  alElegir(h);
                  setResultados(null);
                  setTexto("");
                }}
                className="w-full rounded-xl border border-borde bg-marfil px-3.5 py-2.5 text-left active:bg-arena"
              >
                <span className="block truncate text-sm text-tinta">{h.nombre}</span>
                <span className="block truncate text-[11px] text-tinta-suave">
                  {[h.ciudad, h.pais].filter(Boolean).join(", ")} · {h.lat.toFixed(4)},{" "}
                  {h.lng.toFixed(4)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {sitio && (
        <p className="flex items-start gap-1.5 text-[11px] text-tinta-suave">
          <TriangleAlert size={12} className="mt-0.5 shrink-0 text-oro" aria-hidden />
          <span>
            Las coordenadas puestas caen en <strong className="font-medium">{sitio}</strong>. Si no
            es ahí, busca el sitio arriba y tócalo.
          </span>
        </p>
      )}
    </div>
  );
}
