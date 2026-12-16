"use client";

import { AnimatePresence, motion } from "motion/react";
import Animacion, { type NombreAnimacion } from "./Animacion";

/** Una animación a pantalla completa que pasa por encima de todo y se va sola. */
export default function Celebracion({
  nombre,
  visible,
  alTerminar,
  tamano = "grande",
}: {
  nombre: NombreAnimacion;
  visible: boolean;
  alTerminar?: () => void;
  tamano?: "grande" | "medio";
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="pointer-events-none fixed inset-0 z-[80] grid place-items-center"
        >
          <Animacion
            nombre={nombre}
            alTerminar={alTerminar}
            className={tamano === "grande" ? "w-[min(100vw,520px)]" : "w-[min(70vw,320px)]"}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
