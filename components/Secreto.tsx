"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/** Mantener pulsado 2 s revela un mensaje que solo ustedes saben que existe. */
export default function Secreto({
  mensaje,
  children,
}: {
  mensaje: string;
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const empezar = () => {
    temporizador.current = setTimeout(() => setVisible(true), 2000);
  };
  const parar = () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  };

  return (
    <div
      onPointerDown={empezar}
      onPointerUp={parar}
      onPointerLeave={parar}
      onContextMenu={(e) => e.preventDefault()}
      className="select-none"
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onClick={() => setVisible(false)}
            className="titulo mt-4 text-center text-lg italic text-rosa-profundo"
          >
            {mensaje}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
