"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { useMenosMovimiento } from "@/lib/movimiento";

/** Como mucho tarda esto en escribirse entera, por larga que sea. */
const TOPE_SEGUNDOS = 6;

/**
 * El texto no está: se va escribiendo palabra por palabra, al ritmo al que
 * se escribe a mano. Los saltos de línea se respetan.
 */
export default function TextoManuscrito({
  texto,
  className = "",
}: {
  texto: string;
  className?: string;
}) {
  const quieto = useMenosMovimiento();

  // Se parte en palabras pero guardando los saltos de línea como piezas
  const piezas = useMemo(() => texto.split(/(\n+|[^\S\n]+)/).filter((t) => t !== ""), [texto]);
  const palabras = piezas.filter((p) => !/^\s+$/.test(p)).length;
  const paso = Math.min(0.055, TOPE_SEGUNDOS / Math.max(palabras, 1));

  if (quieto) {
    return <p className={`whitespace-pre-line ${className}`}>{texto}</p>;
  }

  let n = -1;
  return (
    <p className={`whitespace-pre-line ${className}`} aria-label={texto}>
      {piezas.map((pieza, i) => {
        if (/^\s+$/.test(pieza)) return <span key={i}>{pieza}</span>;
        n += 1;
        return (
          <motion.span
            key={i}
            aria-hidden
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: n * paso, ease: "easeOut" }}
            className="inline-block"
          >
            {pieza}
          </motion.span>
        );
      })}
    </p>
  );
}
