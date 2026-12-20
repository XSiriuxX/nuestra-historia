"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as maplibregl from "maplibre-gl";
import type { Map as MapaLibre } from "maplibre-gl";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Lugar, Medio } from "@/lib/types";
import { fechaBonita } from "@/lib/fechas";

// maplibre busca su worker en una ruta que el bundler no emite, y la petición
// acaba en el 404 de la app: devuelve HTML, el worker no arranca y el mapa se
// queda en un hueco vacío. Lo servimos nosotros desde /public.
// scripts/copiar-worker.mjs lo pone ahí antes de cada build.
maplibregl.setWorkerUrl("/maplibre-worker.js");

/** Teselas gratuitas, sin clave de API y sin limite de uso. */
const ESTILO = "https://tiles.openfreemap.org/styles/positron";

/** Supabase puede devolver las coordenadas como texto; aquí siempre son números. */
const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** Un lugar solo se pinta si sus coordenadas son coordenadas de verdad. */
function coords(l: Lugar): [number, number] | null {
  const lat = num(l.lat);
  const lng = num(l.lng);
  if (lat === null || lng === null) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lng, lat];
}

export default function Mapa({
  lugares,
  fotosPorLugar,
}: {
  lugares: Lugar[];
  fotosPorLugar: Record<string, Medio[]>;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaLibre | null>(null);
  const [elegido, setElegido] = useState<Lugar | null>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    if (!contenedor.current || mapa.current) return;

    const conSitio = lugares.filter((l) => coords(l) !== null);
    const visitados = conSitio.filter((l) => l.visitado);
    const base = visitados.length > 0 ? visitados : conSitio;
    const centro = base.length > 0 ? coords(base[0])! : ([-77.03, -12.05] as [number, number]);

    const m = new maplibregl.Map({
      container: contenedor.current,
      style: ESTILO,
      center: centro,
      zoom: 3.2,
      attributionControl: { compact: true },
    });

    // El contenedor mide en dvh y a veces acaba de asentarse: sin este
    // resize el lienzo se queda del tamaño que tenía al nacer, que puede
    // ser cero, y el mapa se ve como un hueco vacío.
    const ajustar = () => m.resize();
    m.once("load", ajustar);
    const observador = new ResizeObserver(ajustar);
    observador.observe(contenedor.current);

    m.on("error", (e) => {
      console.error("[mapa]", e.error?.message ?? e);
      setFallo(true);
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    mapa.current = m;

    conSitio.forEach((lugar) => {
      const sitio = coords(lugar)!;
      const punto = document.createElement("button");
      punto.type = "button";
      punto.setAttribute("aria-label", lugar.nombre);
      punto.style.cssText = `
        width:${lugar.visitado ? 20 : 14}px;height:${lugar.visitado ? 20 : 14}px;
        border-radius:999px;cursor:pointer;
        background:${lugar.visitado ? "#e7a3ac" : "transparent"};
        border:2px solid ${lugar.visitado ? "#ffffff" : "#c9a059"};
        box-shadow:0 2px 8px rgba(72,49,54,.35);`;
      punto.addEventListener("click", (ev) => {
        ev.stopPropagation();
        setElegido(lugar);
        m.flyTo({ center: sitio, zoom: 8, duration: 900 });
      });
      new maplibregl.Marker({ element: punto }).setLngLat(sitio).addTo(m);
    });

    // La ruta cronológica se va trazando sola, y un punto la recorre
    if (conSitio.length > 1) {
      const ruta = [...conSitio].sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""));
      const puntos = ruta.map((l) => coords(l)!);

      m.once("load", () => {
        m.addSource("ruta", {
          type: "geojson",
          data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [puntos[0]] } },
        });
        m.addLayer({
          id: "ruta",
          type: "line",
          source: "ruta",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#d98fa0", "line-width": 2.4, "line-opacity": 0.9 },
        });

        const viajero = document.createElement("span");
        viajero.className =
          "block size-3 rounded-full bg-[#c2607a] ring-4 ring-[#f3c6ce] transition-opacity duration-500";
        const marcaViajera = new maplibregl.Marker({ element: viajero })
          .setLngLat(puntos[0])
          .addTo(m);

        const DURACION = 900; // por tramo
        let tramo = 0;
        let inicio = performance.now();
        const trazadas: [number, number][] = [puntos[0]];

        const paso = (ahora: number) => {
          if (!mapa.current) return;
          const t = Math.min(1, (ahora - inicio) / DURACION);
          const a = puntos[tramo];
          const b2 = puntos[tramo + 1];
          const aqui: [number, number] = [a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t];

          marcaViajera.setLngLat(aqui);
          const fuente = m.getSource("ruta") as maplibregl.GeoJSONSource | undefined;
          fuente?.setData({
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: [...trazadas, aqui] },
          });

          if (t < 1) {
            requestAnimationFrame(paso);
            return;
          }
          trazadas.push(b2);
          tramo += 1;
          if (tramo < puntos.length - 1) {
            inicio = ahora;
            requestAnimationFrame(paso);
          } else {
            viajero.style.opacity = "0";
          }
        };
        requestAnimationFrame(paso);
      });
    }

    if (base.length > 1) {
      const limites = new maplibregl.LngLatBounds();
      base.forEach((l) => limites.extend(coords(l)!));
      m.fitBounds(limites, { padding: 70, maxZoom: 6, duration: 0 });
    }

    return () => {
      observador.disconnect();
      m.remove();
      mapa.current = null;
    };
  }, [lugares]);

  const fotos = elegido ? (fotosPorLugar[elegido.id] ?? []) : [];

  return (
    <div className="relative">
      <div
        ref={contenedor}
        className="h-[62svh] w-full overflow-hidden rounded-3xl border border-borde bg-arena/50"
      />

      {fallo && (
        <p className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-sm text-tinta-suave">
          El mapa no ha podido cargarse. Puede ser la conexión: desliza hacia abajo para
          recargar.
        </p>
      )}

      <AnimatePresence>
        {elegido && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => info.offset.y > 90 && setElegido(null)}
            className="absolute inset-x-0 bottom-0 z-20 rounded-t-[1.75rem] border border-borde bg-marfil p-5 pb-6 shadow-[0_-10px_40px_-18px_rgba(72,49,54,0.4)]"
          >
            <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-borde" aria-hidden />
            <button
              type="button"
              onClick={() => setElegido(null)}
              aria-label="Cerrar"
              className="absolute right-4 top-4 grid size-8 place-items-center rounded-full bg-arena text-tinta-suave"
            >
              <X size={15} />
            </button>

            <p className="capitular text-rosa-profundo">
              {elegido.visitado ? "Hemos estado aquí" : "Pendiente"}
            </p>
            <h3 className="titulo mt-1.5 text-2xl text-tinta">{elegido.nombre}</h3>
            <p className="mt-1 text-sm text-tinta-suave">
              {[elegido.ciudad, elegido.pais].filter(Boolean).join(" · ")}
              {elegido.fecha ? ` · ${fechaBonita(elegido.fecha)}` : ""}
            </p>
            {elegido.nota && (
              <p className="mt-3 text-[0.95rem] leading-relaxed text-tinta">{elegido.nota}</p>
            )}

            {fotos.length > 0 && (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {fotos.slice(0, 8).map((f) => (
                  <span
                    key={f.id}
                    className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-arena"
                  >
                    <Image
                      src={f.thumb_url ?? f.url}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
