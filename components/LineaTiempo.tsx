"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import Foto from "./Foto";
import Revelar from "./Revelar";
import { fechaBonita } from "@/lib/fechas";
import { ETIQUETA_TIPO, ICONO_TIPO, type Medio, type Momento } from "@/lib/types";
import type { Hito } from "@/lib/fechas";

type Entrada =
  | { clase: "momento"; fecha: Date; momento: Momento; portada: Medio | null }
  | { clase: "hito"; fecha: Date; hito: Hito };

export default function LineaTiempo({
  momentos,
  portadas,
  hitos,
}: {
  momentos: Momento[];
  portadas: Record<string, Medio | undefined>;
  hitos: Hito[];
}) {
  const marco = useRef<HTMLDivElement>(null);
  const [anio, setAnio] = useState<string>("");

  const { scrollYProgress } = useScroll({
    target: marco,
    offset: ["start 0.9", "end 0.4"],
  });
  const trazo = useSpring(scrollYProgress, { stiffness: 80, damping: 26, restDelta: 0.001 });

  const entradas: Entrada[] = [
    ...momentos.map((m) => ({
      clase: "momento" as const,
      fecha: new Date(`${m.fecha}T12:00:00`),
      momento: m,
      portada: portadas[m.id] ?? null,
    })),
    ...hitos
      .filter((h) => h.pasado)
      .map((h) => ({ clase: "hito" as const, fecha: new Date(h.fecha), hito: h })),
  ].sort((a, b) => b.fecha.getTime() - a.fecha.getTime());

  useEffect(() => {
    const nodos = marco.current?.querySelectorAll<HTMLElement>("[data-anio]");
    if (!nodos?.length) return;

    const observador = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setAnio(visible.target.getAttribute("data-anio") ?? "");
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );

    nodos.forEach((n) => observador.observe(n));
    return () => observador.disconnect();
  }, [entradas.length]);

  return (
    <div ref={marco} className="relative">
      {/* El año, en una barra que se queda arriba mientras bajas */}
      <div className="pointer-events-none sticky top-0 z-30 -mb-10 h-10 bg-gradient-to-b from-crema via-crema/85 to-transparent">
        <div className="flex h-full items-start justify-end px-6 pt-1">
          <AnimatePresence mode="popLayout">
            {anio && (
              <motion.span
                key={anio}
                initial={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="capitular tabular-nums text-tinta-suave"
              >
                {anio}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* El hilo que se va trazando */}
      <svg
        aria-hidden
        className="pointer-events-none absolute left-[33px] top-10 z-0 h-[calc(100%-4rem)] w-px overflow-visible"
        preserveAspectRatio="none"
        viewBox="0 0 1 100"
      >
        <line x1="0.5" y1="0" x2="0.5" y2="100" stroke="var(--borde)" strokeWidth="1" />
        <motion.line
          x1="0.5"
          y1="0"
          x2="0.5"
          y2="100"
          stroke="var(--rosa)"
          strokeWidth="1.5"
          style={{ pathLength: trazo }}
        />
      </svg>

      <ol className="relative z-10 space-y-5 px-6">
        {entradas.map((e, i) =>
          e.clase === "hito" ? (
            <li
              key={`h-${e.hito.dias}`}
              data-anio={e.fecha.getFullYear()}
              style={{ zIndex: 60 + i }}
              className="relative pl-10"
            >
              <Revelar retraso={Math.min(i, 6) * 0.03}>
                <span
                  aria-hidden
                  className="absolute left-0 top-3 grid size-[19px] place-items-center rounded-full border border-oro/40 bg-crema text-[9px] text-oro"
                >
                  ✦
                </span>
                <p className="capitular inline-block rounded-full border border-oro/25 bg-crema px-3.5 py-1.5 text-oro shadow-[0_2px_10px_-4px_rgba(72,49,54,0.3)]">
                  {e.hito.etiqueta}
                </p>
              </Revelar>
            </li>
          ) : (
            <li
              key={e.momento.id}
              data-anio={e.fecha.getFullYear()}
              style={{ top: `calc(3.4rem + ${Math.min(i, 8) * 6}px)`, zIndex: 10 + i }}
              className="apilada relative pl-10"
            >
              <Revelar retraso={Math.min(i, 6) * 0.04} lado={i % 2 === 0 ? "izq" : "der"}>
                <span
                  aria-hidden
                  className="absolute left-0 top-6 grid size-[19px] place-items-center rounded-full border border-borde bg-marfil text-[10px] text-rosa-profundo"
                >
                  {ICONO_TIPO[e.momento.tipo]}
                </span>
                <Link
                  href={`/momento/${e.momento.id}`}
                  transitionTypes={["nav-adelante"]}
                  className="tarjeta block overflow-hidden"
                >
                  {e.portada && (
                    <Foto
                      src={e.portada.thumb_url ?? e.portada.url}
                      alt=""
                      fill
                      sizes="(max-width: 520px) 100vw, 480px"
                      className="object-cover"
                      claseContenedor="aspect-[16/10] w-full"
                    />
                  )}
                  <div className="p-5">
                    <p className="capitular mb-2 text-rosa-profundo">
                      {ETIQUETA_TIPO[e.momento.tipo]}
                    </p>
                    <h3 className="titulo text-[1.45rem] leading-tight text-tinta">
                      {e.momento.titulo}
                    </h3>
                    <p className="mt-1.5 text-xs text-tinta-suave">
                      {fechaBonita(e.momento.fecha)}
                    </p>
                    {e.momento.relato && (
                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-tinta-suave">
                        {e.momento.relato}
                      </p>
                    )}
                  </div>
                </Link>
              </Revelar>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
