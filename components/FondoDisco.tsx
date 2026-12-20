"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useMusica } from "@/lib/reproductor";

/**
 * La portada del disco que suena, enorme y desenfocada detrás de todo.
 * Cada canción tiñe la pantalla de su color sin tener que calcular ninguno.
 */
export default function FondoDisco() {
  const musica = useMusica();
  const portada = musica?.actual?.portada_url;

  return (
    <AnimatePresence mode="wait">
      {portada && (
        <motion.div
          key={portada}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <Image
            src={portada}
            alt=""
            fill
            sizes="100vw"
            priority={false}
            className="scale-150 object-cover blur-[70px] saturate-150"
          />
          {/* para que el texto siga leyéndose encima */}
          <span className="absolute inset-0 bg-crema/55" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
