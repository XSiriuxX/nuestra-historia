"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import Foto from "./Foto";
import { vibrar } from "@/lib/haptica";
import { fechaCorta } from "@/lib/fechas";
import type { Medio } from "@/lib/types";

const CUANTAS = 26;

/**
 * Las fotos tiradas sobre una mesa: cada una con su inclinación, se
 * arrastran con el dedo y la que tocas se pone encima de las demás.
 */
export default function Mesa({ medios }: { medios: Medio[] }) {
  const tablero = useRef<HTMLDivElement>(null);
  const encima = useRef(10);
  const [orden, setOrden] = useState<Record<string, number>>({});

  // Posición y giro fijos por foto: si se recalcularan, saltarían al tocarlas
  const repartidas = useMemo(() => {
    const lista = medios.filter((m) => m.tipo !== "video").slice(0, CUANTAS);
    return lista.map((m, i) => {
      const semilla = (i * 2654435761) % 1000;
      const fila = Math.floor(i / 2);
      return {
        medio: m,
        izq: 3 + (semilla % 23) + (i % 2) * 26,
        arriba: fila * 150 + (semilla % 40),
        giro: ((semilla % 21) - 10) * 0.9,
      };
    });
  }, [medios]);

  if (repartidas.length === 0) return null;

  const alto = Math.ceil(repartidas.length / 2) * 150 + 260;

  return (
    <div
      ref={tablero}
      className="relative mx-auto w-full overflow-hidden px-2"
      style={{ height: alto }}
    >
      {repartidas.map(({ medio, izq, arriba, giro }) => (
        <motion.div
          key={medio.id}
          drag
          dragMomentum={false}
          dragConstraints={tablero}
          dragElastic={0.12}
          whileDrag={{ scale: 1.06, rotate: 0, zIndex: 999 }}
          onDragStart={() => {
            vibrar("toque");
            encima.current += 1;
            setOrden((o) => ({ ...o, [medio.id]: encima.current }));
          }}
          initial={{ opacity: 0, y: 24, rotate: giro }}
          animate={{ opacity: 1, y: 0, rotate: giro }}
          transition={{ type: "spring", stiffness: 240, damping: 26 }}
          style={{
            left: `${izq}%`,
            top: arriba,
            zIndex: orden[medio.id] ?? 1,
            touchAction: "none",
          }}
          className="absolute w-[46%] max-w-[210px] cursor-grab rounded-[0.6rem] bg-white p-2 pb-7 shadow-[0_10px_26px_-12px_rgba(72,49,54,0.55)] active:cursor-grabbing"
        >
          <Foto
            src={medio.thumb_url ?? medio.url}
            alt={medio.pie ?? ""}
            fill
            sizes="(max-width: 520px) 46vw, 210px"
            className="pointer-events-none object-cover"
            claseContenedor="aspect-square w-full rounded-[0.3rem]"
          />
          <span className="manuscrita absolute inset-x-2 bottom-1 truncate text-center text-[13px] text-tinta-suave">
            {medio.pie || (medio.fecha ? fechaCorta(medio.fecha) : "")}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
