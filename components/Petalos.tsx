"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { useMenosMovimiento } from "@/lib/movimiento";

const CUANTOS = 18;

/** Pétalos cayendo despacio. Solo sale el día de un hito. */
export default function Petalos() {
  const quieto = useMenosMovimiento();

  const petalos = useMemo(
    () =>
      Array.from({ length: CUANTOS }, (_, i) => {
        const semilla = (i * 2654435761) % 997;
        return {
          izq: (semilla % 100) + Math.random() * 0.001,
          retraso: (semilla % 70) / 10,
          duracion: 11 + (semilla % 9),
          escala: 0.55 + ((semilla % 50) / 100),
          deriva: ((semilla % 60) - 30) * 1.6,
          giro: (semilla % 2 ? 1 : -1) * (180 + (semilla % 200)),
          tono: ["#f0b7bf", "#e9a3ae", "#f6cdb4", "#f3dce0"][semilla % 4],
        };
      }),
    [],
  );

  if (quieto) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      {petalos.map((p, i) => (
        <motion.span
          key={i}
          initial={{ y: "-12vh", x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: "112vh",
            x: p.deriva,
            rotate: p.giro,
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: p.duracion,
            delay: p.retraso,
            repeat: Infinity,
            ease: "linear",
            times: [0, 0.08, 0.85, 1],
          }}
          style={{
            left: `${p.izq}%`,
            width: 13 * p.escala,
            height: 17 * p.escala,
            background: p.tono,
            borderRadius: "70% 0 70% 0",
          }}
          className="absolute top-0 block"
        />
      ))}
    </div>
  );
}
