"use client";

import { motion } from "motion/react";

/** Un título que entra palabra por palabra en vez de todo de golpe. */
export default function TextoRevelado({
  texto,
  className = "",
  retraso = 0,
  como: Como = "h1",
}: {
  texto: string;
  className?: string;
  retraso?: number;
  como?: "h1" | "h2" | "h3" | "p";
}) {
  const palabras = texto.split(" ");

  return (
    <Como className={className}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden className="inline-block overflow-hidden align-bottom">
        {palabras.map((palabra, i) => (
          <motion.span
            key={`${palabra}-${i}`}
            className="inline-block whitespace-pre"
            initial={{ y: "0.9em", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.75,
              delay: retraso + i * 0.075,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {palabra}
            {i < palabras.length - 1 ? " " : ""}
          </motion.span>
        ))}
      </span>
    </Como>
  );
}
