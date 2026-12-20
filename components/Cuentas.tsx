"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";

export type Cuenta = { valor: number; unidad: string; nota: string };

/** Va enseñando de una en una las cuentas raras que salen de vuestros datos. */
export default function Cuentas({ cuentas }: { cuentas: Cuenta[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (cuentas.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % cuentas.length), 4200);
    return () => clearInterval(id);
  }, [cuentas.length]);

  if (cuentas.length === 0) return null;
  const c = cuentas[i];

  return (
    <button
      type="button"
      onClick={() => setI((n) => (n + 1) % cuentas.length)}
      className="tarjeta block w-full overflow-hidden px-6 py-7 text-center"
      aria-label="Ver otra cuenta"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="block"
        >
          <span className="titulo block text-[2.6rem] leading-none text-tinta">
            <NumberFlow value={c.valor} locales="es-PE" />
          </span>
          <span className="capitular mt-2.5 block text-rosa-profundo">{c.unidad}</span>
          <span className="mt-3 block text-[0.9rem] leading-relaxed text-tinta-suave">
            {c.nota}
          </span>
        </motion.span>
      </AnimatePresence>

      <span className="mt-5 flex justify-center gap-1.5" aria-hidden>
        {cuentas.map((_, n) => (
          <span
            key={n}
            className={`block size-1.5 rounded-full transition-colors ${
              n === i ? "bg-rosa" : "bg-borde"
            }`}
          />
        ))}
      </span>
    </button>
  );
}
