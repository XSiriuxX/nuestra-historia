"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lock, Mail } from "lucide-react";
import type { Carta } from "@/lib/types";
import { fechaBonita, diasHasta } from "@/lib/fechas";
import { parseISO } from "date-fns";

export default function TarjetaCarta({ carta }: { carta: Carta }) {
  const [abierta, setAbierta] = useState(false);
  const fecha = parseISO(carta.abrir_el);
  const faltan = diasHasta(fecha);
  const bloqueada = faltan > 0;

  return (
    <article
      className={`tarjeta overflow-hidden ${bloqueada ? "bg-arena/60" : ""}`}
      aria-label={carta.titulo}
    >
      <button
        type="button"
        disabled={bloqueada}
        onClick={() => setAbierta((v) => !v)}
        className="flex w-full items-start gap-4 p-5 text-left disabled:cursor-default"
      >
        <span
          className={`mt-0.5 grid size-11 shrink-0 place-items-center rounded-full ${
            bloqueada ? "bg-borde text-tinta-suave" : "bg-rosa-suave text-rosa-profundo"
          }`}
        >
          {bloqueada ? <Lock size={17} /> : <Mail size={17} />}
        </span>

        <span className="min-w-0 flex-1">
          <span className="capitular block text-tinta-suave">de {carta.de}</span>
          <span className="titulo mt-1.5 block text-[1.3rem] leading-tight text-tinta">
            {carta.titulo}
          </span>
          <span className="mt-2 block text-xs text-tinta-suave">
            {bloqueada
              ? `Se abre el ${fechaBonita(carta.abrir_el)} · faltan ${faltan.toLocaleString("es")} ${
                  faltan === 1 ? "día" : "días"
                }`
              : abierta
                ? "Toca para cerrar"
                : "Ya se puede abrir · toca para leer"}
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {abierta && !bloqueada && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-borde px-5 py-5">
              <p className="whitespace-pre-line text-[0.95rem] leading-[1.75] text-tinta">
                {carta.cuerpo}
              </p>
              <p className="titulo mt-5 text-right text-lg text-rosa-profundo">— {carta.de}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
