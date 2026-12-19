"use client";

import { useMemo, useState } from "react";
import Foto from "./Foto";
import { motion } from "motion/react";
import Carrete, { type Origen } from "./Carrete";
import { Play } from "lucide-react";
import type { Medio } from "@/lib/types";
import { mesBonito } from "@/lib/fechas";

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

  let indiceGlobal = -1;

  return (
    <>
      <div className="space-y-8">
        {grupos.map((grupo) => (
          <section key={grupo.clave || "todo"}>
            {grupo.titulo && (
              <h2 className="capitular mb-3 px-6 text-tinta-suave">{grupo.titulo}</h2>
            )}
            <div className="grid grid-cols-3 gap-1 px-1">
              {grupo.items.map((m) => {
                indiceGlobal += 1;
                const i = indiceGlobal;
                return (
                  <motion.button
                    key={m.id}
                    type="button"
                    data-foto={m.id}
                    onClick={(e) =>
                      setOrigen({ indice: i, rect: e.currentTarget.getBoundingClientRect() })
                    }
                    whileTap={{ scale: 0.96 }}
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

      <Carrete medios={ordenados} origen={origen} alCerrar={() => setOrigen(null)} />

    </>
  );
}
