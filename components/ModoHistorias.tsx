"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { AnimatePresence, motion } from "motion/react";
import { X, Sparkles } from "lucide-react";
import type { Medio } from "@/lib/types";

const DURACION = 4200;

export default function ModoHistorias({ medios }: { medios: Medio[] }) {
  const [abierto, setAbierto] = useState(false);
  if (medios.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex items-center gap-2 rounded-full border border-borde bg-marfil px-4 py-2 text-sm font-medium text-tinta transition-colors active:bg-arena"
      >
        <Sparkles size={15} className="text-rosa-profundo" aria-hidden />
        Modo historias
      </button>

      <AnimatePresence>
        {abierto && <Reproductor medios={medios} cerrar={() => setAbierto(false)} />}
      </AnimatePresence>
    </>
  );
}

function Reproductor({ medios, cerrar }: { medios: Medio[]; cerrar: () => void }) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: DURACION, stopOnInteraction: false }),
  ]);
  const [actual, setActual] = useState(0);

  const alMover = useCallback(() => {
    if (embla) setActual(embla.selectedScrollSnap());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    embla.on("select", alMover);
    return () => {
      embla.off("select", alMover);
    };
  }, [embla, alMover]);

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", alPulsar);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alPulsar);
      document.body.style.overflow = "";
    };
  }, [cerrar]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-[#171012]"
    >
      <div className="absolute inset-x-0 top-0 z-10 flex gap-1 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {medios.map((m, i) => (
          <span key={m.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
            <motion.span
              className="block h-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: i < actual ? "100%" : i === actual ? "100%" : 0 }}
              transition={{ duration: i === actual ? DURACION / 1000 : 0, ease: "linear" }}
            />
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={cerrar}
        aria-label="Cerrar"
        className="absolute right-3 top-[max(2.4rem,calc(env(safe-area-inset-top)+1.6rem))] z-20 grid size-10 place-items-center rounded-full bg-white/12 text-white backdrop-blur"
      >
        <X size={18} />
      </button>

      <div className="h-full overflow-hidden" ref={emblaRef}>
        <div className="flex h-full">
          {medios.map((m) => (
            <div key={m.id} className="relative h-full min-w-0 flex-[0_0_100%]">
              {m.tipo === "video" ? (
                <video
                  src={m.url}
                  className="h-full w-full object-contain"
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <Image
                  src={m.url}
                  alt={m.pie ?? ""}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority
                />
              )}
              {m.pie && (
                <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-sm text-white/95">
                  {m.pie}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
