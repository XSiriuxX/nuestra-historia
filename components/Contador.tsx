"use client";

import { useEffect, useRef, useState } from "react";
import NumberFlow, { continuous } from "@number-flow/react";
import { motion } from "motion/react";
import { vibrar } from "@/lib/haptica";
import { useMenosMovimiento } from "@/lib/movimiento";

/** Los días juntos, con los dígitos girando como un contador de gasolinera. */
export default function Contador({
  dias,
  celebrar = false,
}: {
  dias: number;
  celebrar?: boolean;
}) {
  const quieto = useMenosMovimiento();
  const [valor, setValor] = useState(0);
  const lanzado = useRef(false);

  useEffect(() => {
    if (quieto) {
      setValor(dias);
      return;
    }
    const t = setTimeout(() => setValor(dias), 350);
    return () => clearTimeout(t);
  }, [dias, quieto]);

  useEffect(() => {
    if (!celebrar || lanzado.current || quieto) return;
    lanzado.current = true;
    let cancelado = false;

    (async () => {
      const confetti = (await import("canvas-confetti")).default;
      if (cancelado) return;
      vibrar("celebracion");
      const colores = ["#e7a3ac", "#f3c6a6", "#c9a059", "#f8dee1"];
      confetti({ particleCount: 80, spread: 74, origin: { y: 0.3 }, colors: colores });
      setTimeout(
        () => confetti({ particleCount: 50, spread: 110, origin: { y: 0.35 }, colors: colores }),
        340,
      );
    })();

    return () => {
      cancelado = true;
    };
  }, [celebrar, quieto]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center"
    >
      <NumberFlow
        value={valor}
        plugins={[continuous]}
        locales="es-ES"
        transformTiming={{ duration: 2000, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}
        spinTiming={{ duration: 2200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}
        className="titulo text-[4.75rem] leading-none text-tinta tabular-nums"
        aria-label={`${dias} días juntos`}
      />
      <span className="capitular mt-3 text-tinta-suave">días juntos</span>
    </motion.div>
  );
}
