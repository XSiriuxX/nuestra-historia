"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Foto from "./Foto";
import { AnimatePresence, motion } from "motion/react";
import Carrete, { type Origen } from "./Carrete";
import { Play } from "lucide-react";
import type { Medio } from "@/lib/types";
import { fechaBonita, mesBonito } from "@/lib/fechas";
import { usePellizco } from "@/lib/pellizco";
import BarraRapida from "./BarraRapida";
import { vibrar } from "@/lib/haptica";

function portada(m: Medio) {
  return m.thumb_url ?? m.url;
}

export default function Galeria({
  medios,
  agrupado = false,
}: {
  medios: Medio[];
  agrupado?: boolean;
}) {
  const [origen, setOrigen] = useState<Origen | null>(null);
  const { columnas, zona } = usePellizco(3);
  const [espiando, setEspiando] = useState<Medio | null>(null);
  const pulsacion = useRef<number | null>(null);
  // Si la pulsación acabó enseñando la foto, el clic que viene detrás no debe abrirla
  const espio = useRef(false);
  const [etiquetas, setEtiquetas] = useState<{ y: number; texto: string }[]>([]);

  const grupos = useMemo(() => {
    if (!agrupado) return [{ clave: "", titulo: "", items: medios }];
    const mapa = new Map<string, Medio[]>();
    medios.forEach((m) => {
      const clave = m.fecha ? m.fecha.slice(0, 7) : "sin-fecha";
      if (!mapa.has(clave)) mapa.set(clave, []);
      mapa.get(clave)!.push(m);
    });
    return [...mapa.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([clave, items]) => ({
        clave,
        titulo: clave === "sin-fecha" ? "Sin fecha" : mesBonito(`${clave}-01`),
        items,
      }));
  }, [medios, agrupado]);

  // El índice que usa el carrete tiene que seguir el orden en que se pintan
  const ordenados = useMemo(() => grupos.flatMap((g) => g.items), [grupos]);

  // Dónde empieza cada mes en la página, para la barra rápida
  useEffect(() => {
    const medir = () => {
      const marcas = [...document.querySelectorAll<HTMLElement>("[data-mes]")].map((e) => ({
        y: e.getBoundingClientRect().top + window.scrollY,
        texto: e.dataset.mes ?? "",
      }));
      setEtiquetas(marcas);
    };
    medir();
    const t = window.setTimeout(medir, 800);
    window.addEventListener("resize", medir);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", medir);
    };
  }, [grupos, columnas]);

  function empezarPulsacion(m: Medio) {
    espio.current = false;
    pulsacion.current = window.setTimeout(() => {
      espio.current = true;
      vibrar("exito");
      setEspiando(m);
    }, 420);
  }
  function soltarPulsacion() {
    if (pulsacion.current) window.clearTimeout(pulsacion.current);
    pulsacion.current = null;
    setEspiando(null);
  }

  let indiceGlobal = -1;

  return (
    <>
      <div className="space-y-8" ref={zona}>
        {grupos.map((grupo) => (
          <section key={grupo.clave || "todo"}>
            {grupo.titulo && (
              <h2 data-mes={grupo.titulo} className="capitular mb-3 px-6 text-tinta-suave">
                {grupo.titulo}
              </h2>
            )}
            <div
              className="grid gap-1 px-1 transition-[grid-template-columns] duration-300"
              style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }}
            >
              {grupo.items.map((m) => {
                indiceGlobal += 1;
                const i = indiceGlobal;
                return (
                  <motion.button
                    key={m.id}
                    type="button"
                    data-foto={m.id}
                    onClick={(e) => {
                      if (espio.current) return; // venía de una pulsación larga
                      setOrigen({ indice: i, rect: e.currentTarget.getBoundingClientRect() });
                    }}
                    layout
                    whileTap={{ scale: 0.96 }}
                    onPointerDown={() => empezarPulsacion(m)}
                    onPointerUp={soltarPulsacion}
                    onPointerLeave={soltarPulsacion}
                    onContextMenu={(e) => e.preventDefault()}
                    className="group relative aspect-square overflow-hidden rounded-lg bg-arena"
                    aria-label={m.pie ?? "Abrir foto"}
                  >
                    <Foto
                      src={portada(m)}
                      alt={m.pie ?? ""}
                      fill
                      sizes="(max-width: 520px) 33vw, 170px"
                      className="object-cover transition-transform duration-500 group-active:scale-105"
                      claseContenedor="absolute inset-0 h-full w-full"
                    />
                    {m.tipo === "video" && (
                      <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/45 backdrop-blur-sm">
                        <Play size={12} className="translate-x-px text-white" fill="white" />
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <BarraRapida etiquetas={etiquetas} />

      {/* Mantener pulsada una foto para espiarla sin abrirla */}
      <AnimatePresence>
        {espiando && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed inset-0 z-[95] grid place-items-center bg-tinta/55 px-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.88 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="w-full max-w-[86vw] overflow-hidden rounded-3xl bg-crema shadow-2xl"
            >
              <span className="relative block aspect-[3/4] w-full">
                <Foto
                  src={espiando.url}
                  alt=""
                  fill
                  sizes="86vw"
                  claseContenedor="absolute inset-0"
                  className="object-cover"
                />
              </span>
              {(espiando.pie || espiando.fecha) && (
                <span className="block px-5 py-4 text-center">
                  {espiando.pie && (
                    <span className="block text-sm text-tinta">{espiando.pie}</span>
                  )}
                  {espiando.fecha && (
                    <span className="mt-1 block text-[11px] text-tinta-suave">
                      {fechaBonita(espiando.fecha)}
                    </span>
                  )}
                </span>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Carrete medios={ordenados} origen={origen} alCerrar={() => setOrigen(null)} />
    </>
  );
}
