"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Corazones, { type Estallido } from "./Corazones";
import { fechaBonita } from "@/lib/fechas";
import { vibrar } from "@/lib/haptica";
import type { Medio } from "@/lib/types";

export type Origen = { indice: number; rect: DOMRect };

type Caja = { top: number; left: number; width: number; height: number };

const SUAVE = { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const };

/** Dónde acaba una foto cuando se muestra entera y centrada en el visor. */
function cajaFinal(m: Medio, anchoPantalla: number, altoPantalla: number): Caja {
  const proporcion = m.ancho && m.alto ? m.ancho / m.alto : 3 / 4;
  let width = anchoPantalla;
  let height = width / proporcion;
  if (height > altoPantalla) {
    height = altoPantalla;
    width = height * proporcion;
  }
  return {
    width,
    height,
    left: (anchoPantalla - width) / 2,
    top: (altoPantalla - height) / 2,
  };
}

const deRect = (r: DOMRect): Caja => ({
  top: r.top,
  left: r.left,
  width: r.width,
  height: r.height,
});

/**
 * Visor a pantalla completa: las fotos se pasan hacia arriba de una en una,
 * y la que abriste crece desde su hueco en la cuadrícula en vez de aparecer.
 */
export default function Carrete({
  medios,
  origen,
  alCerrar,
}: {
  medios: Medio[];
  origen: Origen | null;
  alCerrar: () => void;
}) {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);

  return montado && origen
    ? createPortal(<Interior medios={medios} origen={origen} alCerrar={alCerrar} />, document.body)
    : null;
}

function Interior({
  medios,
  origen,
  alCerrar,
}: {
  medios: Medio[];
  origen: Origen;
  alCerrar: () => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(origen.indice);
  const [volando, setVolando] = useState<{ medio: Medio; desde: Caja; hasta: Caja } | null>(null);
  const [llego, setLlego] = useState(false);
  const [grandeLista, setGrandeLista] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [chrome, setChrome] = useState(true);
  const [estallidos, setEstallidos] = useState<Estallido[]>([]);
  const ultimoToque = useRef<{ t: number; x: number; y: number } | null>(null);
  const esperandoToque = useRef<number | null>(null);

  // Colocarse en la foto tocada y preparar el vuelo, todo antes de pintar
  useLayoutEffect(() => {
    const caja = scroller.current;
    if (!caja) return;
    const alto = caja.clientHeight;
    caja.scrollTop = origen.indice * alto;
    setVolando({
      medio: medios[origen.indice],
      desde: deRect(origen.rect),
      hasta: cajaFinal(medios[origen.indice], caja.clientWidth, alto),
    });
  }, [origen, medios]);

  // Si la foto grande tarda demasiado, se sigue adelante igual
  useEffect(() => {
    const t = window.setTimeout(() => setGrandeLista(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // Bloquear el scroll de la página de atrás
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  // Saber en qué foto estamos
  useEffect(() => {
    const caja = scroller.current;
    if (!caja) return;
    let tiempo: number;
    const alDesplazar = () => {
      window.clearTimeout(tiempo);
      tiempo = window.setTimeout(() => {
        const i = Math.round(caja.scrollTop / caja.clientHeight);
        setActual((prev) => (prev === i ? prev : i));
      }, 90);
    };
    caja.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      window.clearTimeout(tiempo);
      caja.removeEventListener("scroll", alDesplazar);
    };
  }, []);

  const cerrar = useCallback(() => {
    if (cerrando) return;
    setCerrando(true);
    const medio = medios[actual];
    const destino = document.querySelector<HTMLElement>(`[data-foto="${medio.id}"]`);
    const caja = scroller.current;

    if (!destino || !caja) return alCerrar();

    const { clientWidth, clientHeight } = caja;
    destino.scrollIntoView({ block: "center" });
    requestAnimationFrame(() => {
      setVolando({
        medio,
        desde: cajaFinal(medio, clientWidth, clientHeight),
        hasta: deRect(destino.getBoundingClientRect()),
      });
    });
  }, [actual, cerrando, medios, alCerrar]);

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [cerrar]);

  const medioActual = medios[actual];
  // La miniatura ampliada se queda encima hasta que la foto de verdad esté
  // cargada: si no, al abrir se vería un hueco negro con mala conexión.
  const cubriendo = Boolean(volando) && (cerrando || !llego || !grandeLista);
  const escondida = !llego && !cerrando ? origen.indice : -1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: cerrando ? 0 : 1 }}
      transition={SUAVE}
      className="fixed inset-0 z-[100] bg-[#0d0809]"
    >
      <div
        ref={scroller}
        className="h-full w-full snap-y snap-mandatory overflow-y-auto overscroll-contain"
        style={{ scrollbarWidth: "none" }}
        onClick={(e) => {
          const ahora = Date.now();
          const previo = ultimoToque.current;
          const doble =
            previo &&
            ahora - previo.t < 320 &&
            Math.hypot(e.clientX - previo.x, e.clientY - previo.y) < 48;

          if (doble) {
            if (esperandoToque.current) window.clearTimeout(esperandoToque.current);
            ultimoToque.current = null;
            vibrar("exito");
            const id = ahora;
            setEstallidos((v) => [...v, { id, x: e.clientX, y: e.clientY }]);
            window.setTimeout(
              () => setEstallidos((v) => v.filter((x) => x.id !== id)),
              1500,
            );
            return;
          }

          ultimoToque.current = { t: ahora, x: e.clientX, y: e.clientY };
          // se espera por si llega un segundo toque, para no parpadear
          esperandoToque.current = window.setTimeout(() => setChrome((v) => !v), 300);
        }}
      >
        {medios.map((m, i) => (
          <div key={m.id} className="grid h-full w-full snap-start place-items-center">
            {/* La foto ocupa el hueco entero y se contiene dentro: así el
                sitio donde acaba coincide con lo que calcula cajaFinal. */}
            <div
              className="relative h-full w-full"
              style={{ visibility: i === escondida ? "hidden" : "visible" }}
            >
              {m.tipo === "video" ? (
                <video
                  src={m.url}
                  poster={m.thumb_url ?? undefined}
                  controls
                  playsInline
                  preload={Math.abs(i - actual) <= 1 ? "metadata" : "none"}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Image
                  src={m.url}
                  alt={m.pie ?? ""}
                  fill
                  sizes="100vw"
                  priority={Math.abs(i - origen.indice) <= 1}
                  onLoad={i === origen.indice ? () => setGrandeLista(true) : undefined}
                  className="object-contain"
                />
              )}
            </div>
          </div>
        ))}
      </div>

      <Corazones estallidos={estallidos} />

      {/* La foto que viaja entre la miniatura y la pantalla completa */}
      <AnimatePresence>
        {volando && cubriendo && (
          <motion.div
            key={cerrando ? "vuelta" : "ida"}
            initial={volando.desde}
            animate={volando.hasta}
            exit={{ opacity: 0 }}
            transition={SUAVE}
            onAnimationComplete={() => (cerrando ? alCerrar() : setLlego(true))}
            className="pointer-events-none fixed overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={volando.medio.thumb_url ?? volando.medio.url}
              alt=""
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {chrome && !cerrando && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between px-4 pb-6 pt-[max(0.9rem,env(safe-area-inset-top))]"
            >
              <span className="rounded-full bg-black/35 px-3 py-1 text-[11px] tabular-nums text-white/90 backdrop-blur-md">
                {actual + 1} / {medios.length}
              </span>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={(e) => {
                  e.stopPropagation();
                  vibrar("toque");
                  cerrar();
                }}
                className="pointer-events-auto grid size-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md active:scale-95"
              >
                <X size={17} />
              </button>
            </motion.div>

            {(medioActual?.pie || medioActual?.fecha) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pointer-events-none fixed inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-14 text-center"
              >
                {medioActual.pie && (
                  <p className="text-[15px] leading-snug text-white">{medioActual.pie}</p>
                )}
                {medioActual.fecha && (
                  <p className="mt-1 text-[11px] text-white/60">
                    {fechaBonita(medioActual.fecha)}
                  </p>
                )}
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
