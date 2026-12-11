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

/** Teselas gratuitas, sin clave de API y sin limite de uso. */
const ESTILO = "https://tiles.openfreemap.org/styles/positron";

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

  useEffect(() => {
    if (!contenedor.current || mapa.current) return;

    const visitados = lugares.filter((l) => l.visitado);
    const base = visitados.length > 0 ? visitados : lugares;

    const m = new maplibregl.Map({
      container: contenedor.current,
      style: ESTILO,
      center: base.length > 0 ? [base[0].lng, base[0].lat] : [-77.03, -12.05],
      zoom: 3.2,
      attributionControl: { compact: true },
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    mapa.current = m;

    lugares.forEach((lugar) => {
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
        m.flyTo({ center: [lugar.lng, lugar.lat], zoom: 8, duration: 900 });
      });
      new maplibregl.Marker({ element: punto }).setLngLat([lugar.lng, lugar.lat]).addTo(m);
    });

    if (base.length > 1) {
      const limites = new maplibregl.LngLatBounds();
      base.forEach((l) => limites.extend([l.lng, l.lat]));
      m.fitBounds(limites, { padding: 70, maxZoom: 6, duration: 0 });
    }

    return () => {
      m.remove();
      mapa.current = null;
    };
  }, [lugares]);

  const fotos = elegido ? (fotosPorLugar[elegido.id] ?? []) : [];

  return (
    <div className="relative">
      <div
        ref={contenedor}
        className="h-[62dvh] w-full overflow-hidden rounded-3xl border border-borde"
      />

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
