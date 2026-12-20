"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useMenosMovimiento } from "@/lib/movimiento";

const DURACION = 5000;

export type Lamina = {
  /** El número grande, si la lámina lleva uno. */
  cifra?: number;
  titular: string;
  pie?: string;
  foto?: string | null;
};

/**
 * El resumen del año, a pantalla completa y una idea por pantalla.
 * Pasan solas; se puede tocar para adelantar.
 */
export default function NuestroAno({ laminas }: { laminas: Lamina[] }) {
  const quieto = useMenosMovimiento();
  const [emblaRef, embla] = useEmblaCarousel(
    { axis: "y", loop: false },
    quieto ? [] : [Autoplay({ delay: DURACION, stopOnInteraction: false })],
  );
  const [actual, setActual] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const alMover = () => setActual(embla.selectedScrollSnap());
    embla.on("select", alMover);
    return () => {
      embla.off("select", alMover);
    };
  }, [embla]);

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-[#1b1012]">
      {/* cuántas van */}
      <div className="absolute inset-x-0 top-[max(0.9rem,env(safe-area-inset-top))] z-20 flex gap-1.5 px-4">
        {laminas.map((_, i) => (
          <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
            <motion.span
              className="block h-full bg-white"
              initial={false}
              animate={{ width: i < actual ? "100%" : i === actual ? "100%" : "0%" }}
              transition={{ duration: i === actual && !quieto ? DURACION / 1000 : 0.2, ease: "linear" }}
            />
          </span>
        ))}
      </div>

      <div className="h-full" ref={emblaRef}>
        <div className="flex h-full flex-col">
          {laminas.map((l, i) => (
            <div key={i} className="relative h-full min-h-0 shrink-0 grow-0 basis-full">
              {l.foto && (
                <>
                  <Image
                    src={l.foto}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover opacity-55"
                    priority={i < 2}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#1b1012] via-[#1b1012]/45 to-[#1b1012]/70" />
                </>
              )}

              <div className="relative grid h-full place-items-center px-9 text-center">
                <motion.div
                  key={`${i}-${actual === i}`}
                  initial={{ opacity: 0, y: 22 }}
                  animate={actual === i ? { opacity: 1, y: 0 } : { opacity: 0.25, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  {typeof l.cifra === "number" && (
                    <span className="titulo block text-[4.6rem] leading-none text-white">
                      <NumberFlow value={actual === i ? l.cifra : 0} locales="es-PE" />
                    </span>
                  )}
                  <h2 className="titulo mt-4 text-[1.9rem] leading-tight text-white">
                    {l.titular}
                  </h2>
                  {l.pie && (
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-white/70">{l.pie}</p>
                  )}
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-[max(1.4rem,env(safe-area-inset-bottom))] z-20 text-center text-[11px] text-white/45">
        desliza hacia arriba
      </p>
    </div>
  );
}
