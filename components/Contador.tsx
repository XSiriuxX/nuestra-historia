"use client";

import { useEffect, useRef } from "react";
import CountUp from "react-countup";
import { motion } from "motion/react";

export default function Contador({
  dias,
  celebrar = false,
}: {
  dias: number;
  celebrar?: boolean;
}) {
  const lanzado = useRef(false);

  useEffect(() => {
    if (!celebrar || lanzado.current) return;
    lanzado.current = true;
    let cancelado = false;

    (async () => {
      const confetti = (await import("canvas-confetti")).default;
      if (cancelado) return;
      const colores = ["#e7a3ac", "#f3c6a6", "#c9a059", "#f8dee1"];
      confetti({ particleCount: 70, spread: 72, origin: { y: 0.35 }, colors: colores });
      setTimeout(
        () => confetti({ particleCount: 45, spread: 100, origin: { y: 0.4 }, colors: colores }),
        320,
      );
    })();

    return () => {
      cancelado = true;
    };
  }, [celebrar]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center"
    >
      <span className="titulo text-[4.75rem] leading-none text-tinta tabular-nums">
        <CountUp end={dias} duration={2.2} separator="." useEasing />
      </span>
      <span className="capitular mt-3 text-tinta-suave">días juntos</span>
    </motion.div>
  );
}
