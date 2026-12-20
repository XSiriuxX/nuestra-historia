"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { Lock } from "lucide-react";
import { parseISO } from "date-fns";
import type { Carta } from "@/lib/types";
import { fechaBonita } from "@/lib/fechas";
import { vibrar } from "@/lib/haptica";
import TextoManuscrito from "./TextoManuscrito";

function restante(hasta: Date) {
  const ms = hasta.getTime() - Date.now();
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  return {
    dias: Math.floor(s / 86400),
    horas: Math.floor((s % 86400) / 3600),
    min: Math.floor((s % 3600) / 60),
    seg: s % 60,
  };
}

function CuentaAtras({ hasta }: { hasta: Date }) {
  const [t, setT] = useState<ReturnType<typeof restante>>(null);

  useEffect(() => {
    setT(restante(hasta));
    const id = setInterval(() => setT(restante(hasta)), 1000);
    return () => clearInterval(id);
  }, [hasta]);

  if (!t) return null;

  const trozo = (n: number, etiqueta: string) => (
    <span className="flex flex-col items-center">
      <span className="titulo text-xl leading-none text-tinta tabular-nums">
        {String(n).padStart(2, "0")}
      </span>
      <span className="mt-1 text-[9px] uppercase tracking-[0.14em] text-tinta-suave">
        {etiqueta}
      </span>
    </span>
  );

  return (
    <div className="mt-3 flex gap-4">
      {trozo(t.dias, "días")}
      {trozo(t.horas, "horas")}
      {trozo(t.min, "min")}
      {trozo(t.seg, "seg")}
    </div>
  );
}

/** Cuánto hay que tirar de la solapa para que el sobre se dé por abierto. */
const TIRON = 38;

export default function TarjetaCarta({ carta }: { carta: Carta }) {
  const [abierta, setAbierta] = useState(false);
  const fecha = parseISO(carta.abrir_el);
  const bloqueada = fecha.getTime() > Date.now();

  // Mientras arrastras la solapa, el giro sigue al dedo
  const tiron = useMotionValue(0);
  const giroTiron = useTransform(tiron, [0, 90], [0, -120]);

  function alternar() {
    if (bloqueada) return;
    if (!abierta) vibrar("exito");
    setAbierta((v) => !v);
  }

  return (
    <article className="[perspective:1400px]">

      <div
        className={`tarjeta relative overflow-hidden ${bloqueada ? "bg-arena/60" : ""}`}
        aria-label={carta.titulo}
      >
        {/* La solapa: se abre tirando de ella hacia abajo, como una de verdad */}
        <motion.span
          aria-hidden
          initial={false}
          drag={!bloqueada && !abierta ? "y" : false}
          dragConstraints={{ top: 0, bottom: 90 }}
          dragElastic={0.18}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.y > TIRON || info.velocity.y > 420) {
              vibrar("exito");
              setAbierta(true);
            }
          }}
          animate={abierta ? { rotateX: -172 } : { rotateX: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            y: abierta ? 0 : tiron,
            rotateX: abierta ? undefined : giroTiron,
            transformOrigin: "top center",
            transformStyle: "preserve-3d",
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          }}
          className={`absolute inset-x-0 top-0 z-20 h-24 bg-rosa-suave ${
            !bloqueada && !abierta ? "gesto-propio cursor-grab active:cursor-grabbing" : "pointer-events-none"
          }`}
        />

        {/* El lacre */}
        <AnimatePresence>
          {!abierta && (
            <motion.span
              aria-hidden
              exit={{ scale: 0, rotate: 140, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute left-1/2 top-[70px] z-30 grid size-9 -translate-x-1/2 place-items-center rounded-full bg-rosa-profundo text-[11px] font-medium text-white shadow-[0_2px_8px_rgba(72,49,54,0.3)]"
            >
              {carta.de.slice(0, 1)}
            </motion.span>
          )}
        </AnimatePresence>

        <button
          type="button"
          disabled={bloqueada}
          onClick={alternar}
          className="relative z-10 flex w-full items-start gap-4 p-5 pt-[104px] text-left disabled:cursor-default"
        >
          <span className="min-w-0 flex-1">
            <span className="capitular block text-tinta-suave">de {carta.de}</span>
            <span className="titulo mt-1.5 block text-[1.35rem] leading-tight text-tinta">
              {carta.titulo}
            </span>

            {bloqueada ? (
              <>
                <span className="mt-2 flex items-center gap-1.5 text-xs text-tinta-suave">
                  <Lock size={12} aria-hidden />
                  Se abre el {fechaBonita(carta.abrir_el)}
                </span>
                <CuentaAtras hasta={fecha} />
              </>
            ) : (
              <span className="mt-2 block text-xs text-tinta-suave">
                {abierta ? "Toca para cerrar" : "Ya se puede abrir · tira de la solapa"}
              </span>
            )}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {abierta && !bloqueada && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 overflow-hidden"
            >
              <motion.div
                initial={{ y: 24 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="papel mx-4 mb-5 rounded-2xl border border-borde px-5 py-6"
              >
                <TextoManuscrito
                  texto={carta.cuerpo}
                  className="manuscrita text-[1.3rem] leading-[1.7] text-tinta"
                />
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.7 }}
                  className="manuscrita mt-5 text-right text-2xl text-rosa-profundo"
                >
                  {carta.de}
                </motion.p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}
