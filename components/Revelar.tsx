"use client";

import { motion } from "motion/react";

/** Aparece deslizando cuando entra en pantalla, alternando el lado. */
export default function Revelar({
  children,
  retraso = 0,
  className,
  lado,
}: {
  children: React.ReactNode;
  retraso?: number;
  className?: string;
  lado?: "izq" | "der";
}) {
  const x = lado === "izq" ? -18 : lado === "der" ? 18 : 0;
  const giro = lado === "izq" ? -0.6 : lado === "der" ? 0.6 : 0;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26, x, rotate: giro }}
      whileInView={{ opacity: 1, y: 0, x: 0, rotate: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.65, delay: retraso, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
