"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Disc3, Pause, Play, SkipForward, X } from "lucide-react";
import { useMusica } from "@/lib/reproductor";
import { vibrar } from "@/lib/haptica";

/** Barrita de la canción que está sonando, justo encima de la navegación. */
export default function BarraMusica() {
  const musica = useMusica();
  const ruta = usePathname();

  if (!musica || ruta?.startsWith("/admin")) return null;
  const { actual, sonando, esperandoToque, alternar, siguiente, apagar } = musica;

  return (
    <AnimatePresence>
      {actual && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="vidrio mx-auto mb-2 flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-3"
        >
          <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-arena">
            {actual.portada_url ? (
              <Image src={actual.portada_url} alt="" fill sizes="36px" className="object-cover" />
            ) : (
              <motion.span
                animate={sonando ? { rotate: 360 } : { rotate: 0 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                className="grid size-full place-items-center text-rosa-profundo"
              >
                <Disc3 size={18} strokeWidth={1.5} />
              </motion.span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-medium leading-tight text-tinta">
              {actual.titulo}
            </span>
            <span className="block truncate text-[10px] leading-tight text-tinta-suave">
              {esperandoToque ? "toca para que suene" : actual.artista}
            </span>
          </span>

          <button
            type="button"
            onClick={() => {
              vibrar("toque");
              alternar();
            }}
            aria-label={sonando ? "Pausar" : "Reanudar"}
            className="shrink-0 text-tinta-suave active:scale-90"
          >
            {sonando ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </button>

          <button
            type="button"
            onClick={() => {
              vibrar("toque");
              siguiente();
            }}
            aria-label="Siguiente"
            className="shrink-0 text-tinta-suave active:scale-90"
          >
            <SkipForward size={15} />
          </button>

          <button
            type="button"
            onClick={apagar}
            aria-label="Quitar la música"
            className="shrink-0 text-tinta-suave/60 active:scale-90"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
