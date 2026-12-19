"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Disc3, ChevronDown, Pause, Play } from "lucide-react";
import { useMusica } from "@/lib/reproductor";
import { vibrar } from "@/lib/haptica";
import type { Cancion } from "@/lib/types";
import { fechaCorta } from "@/lib/fechas";

export default function TarjetaCancion({
  cancion,
  nombreA,
  nombreB,
}: {
  cancion: Cancion;
  nombreA: string;
  nombreB: string;
}) {
  const [abierta, setAbierta] = useState(false);
  const musica = useMusica();
  const suena = Boolean(musica?.sonando && musica.actual?.id === cancion.id);

  const dedicatoria =
    cancion.dedicada_por === "ambos"
      ? "De los dos"
      : cancion.dedicada_por === "a"
        ? `${nombreA} → ${nombreB}`
        : `${nombreB} → ${nombreA}`;

  return (
    <article className="tarjeta overflow-hidden">
      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        className="flex w-full items-center gap-4 p-4 text-left"
      >
        <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-arena">
          {cancion.portada_url ? (
            <Image src={cancion.portada_url} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <motion.span
              animate={suena ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="grid size-full place-items-center text-rosa"
            >
              <Disc3 size={24} strokeWidth={1.4} />
            </motion.span>
          )}

          {cancion.audio_url && (
            <span
              role="button"
              tabIndex={0}
              aria-label={suena ? `Pausar ${cancion.titulo}` : `Escuchar ${cancion.titulo}`}
              onClick={(ev) => {
                ev.stopPropagation();
                vibrar("toque");
                musica?.poner(cancion);
              }}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.stopPropagation();
                  musica?.poner(cancion);
                }
              }}
              className="absolute inset-0 grid place-items-center bg-[#1b1012]/35 text-white backdrop-blur-[1px] active:scale-95"
            >
              {suena ? (
                <Pause size={18} fill="currentColor" />
              ) : (
                <Play size={18} fill="currentColor" className="translate-x-px" />
              )}
            </span>
          )}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-tinta">{cancion.titulo}</span>
          <span className="block truncate text-sm text-tinta-suave">{cancion.artista}</span>
          <span className="mt-1.5 inline-block rounded-full bg-rosa-suave px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-rosa-profundo">
            {dedicatoria}
          </span>
        </span>

        <motion.span animate={{ rotate: abierta ? 180 : 0 }} className="text-tinta-suave">
          <ChevronDown size={18} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {abierta && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-borde px-4 py-4">
              {cancion.motivo && (
                <p className="titulo text-[1.05rem] leading-snug text-tinta">
                  «{cancion.motivo}»
                </p>
              )}
              {cancion.fecha && (
                <p className="text-xs text-tinta-suave">{fechaCorta(cancion.fecha)}</p>
              )}
              {cancion.audio_url ? (
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    vibrar("toque");
                    musica?.poner(cancion);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-rosa py-2.5 text-sm font-medium text-white active:opacity-80"
                >
                  {suena ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
                  {suena ? "Pausar" : "Escucharla entera"}
                </button>
              ) : (
                cancion.spotify_id && (
                  <>
                    <iframe
                      title={`${cancion.titulo} en Spotify`}
                      src={`https://open.spotify.com/embed/track/${cancion.spotify_id}?theme=0`}
                      width="100%"
                      height="80"
                      loading="lazy"
                      allow="encrypted-media; clipboard-write"
                      className="rounded-xl border-0"
                    />
                    <p className="text-[11px] text-tinta-suave">
                      Spotify solo deja oír 30 segundos aquí. Sube el archivo desde el panel y
                      suena entera.
                    </p>
                  </>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
