"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { RotateCcw, Shuffle } from "lucide-react";
import Foto from "./Foto";
import { fechaBonita } from "@/lib/fechas";
import { vibrar } from "@/lib/haptica";
import { useMenosMovimiento } from "@/lib/movimiento";
import { ETIQUETA_TIPO, type Medio, type Momento } from "@/lib/types";

const CUANTAS = 12;
const UMBRAL = 90;

type Carta = { momento: Momento; portada: Medio | null };

/**
 * Un montón de recuerdos que se pasan con el dedo: arrastras el de arriba,
 * se inclina al moverse, sale volando y aparece el siguiente.
 */
export default function Baraja({
  momentos,
  portadas,
}: {
  momentos: Momento[];
  portadas: Record<string, Medio | undefined>;
}) {
  const quieto = useMenosMovimiento();

  // El servidor pinta el orden tal cual y el navegador lo baraja al montar:
  // si se barajara al pintar, el HTML del servidor y el del móvil no coincidirían.
  const [mazo, setMazo] = useState<Carta[]>(() =>
    momentos.slice(0, CUANTAS).map((m) => ({ momento: m, portada: portadas[m.id] ?? null })),
  );
  const [arriba, setArriba] = useState(0);

  useEffect(() => {
    const copia = [...momentos];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    setMazo(copia.slice(0, CUANTAS).map((m) => ({ momento: m, portada: portadas[m.id] ?? null })));
    setArriba(0);
  }, [momentos, portadas]);
  const quedan = mazo.slice(arriba, arriba + 3);

  if (mazo.length === 0) return null;

  // overflow-x-clip recorta la tarjeta que sale volando justo en el borde de
  // la pantalla, para que no ensanche la página. `clip` y no `hidden`: hidden
  // crearía un contenedor de desplazamiento y rompería cosas de alrededor.
  return (
    <section className="overflow-x-clip px-6">
      <h2 className="capitular pb-3 text-tinta-suave">El montón de recuerdos</h2>

      <div className="relative h-[310px] select-none">
        <AnimatePresence initial={false}>
          {quedan.length === 0 ? (
            <motion.button
              key="fin"
              type="button"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => {
                vibrar("toque");
                setArriba(0);
              }}
              className="tarjeta absolute inset-0 flex flex-col items-center justify-center gap-3 text-tinta-suave"
            >
              <RotateCcw size={20} className="text-rosa-profundo" aria-hidden />
              <span className="text-sm">Volver a barajar</span>
            </motion.button>
          ) : (
            quedan
              .map((c, posicion) => (
                <Tarjeta
                  key={c.momento.id}
                  carta={c}
                  posicion={posicion}
                  quieto={quieto}
                  alSalir={() => setArriba((n) => n + 1)}
                />
              ))
              .reverse()
          )}
        </AnimatePresence>
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-tinta-suave">
        <Shuffle size={12} className="text-rosa-profundo" aria-hidden />
        deslízalo para ver otro, tócalo para abrirlo
      </p>
    </section>
  );
}

function Tarjeta({
  carta,
  posicion,
  quieto,
  alSalir,
}: {
  carta: Carta;
  posicion: number;
  quieto: boolean;
  alSalir: () => void;
}) {
  const router = useRouter();
  const x = useMotionValue(0);
  // Motion dispara onTap también cuando el gesto fue un arrastre, así que
  // se lleva la cuenta a mano: cada gesto empieza en falso y solo un
  // arrastre de verdad lo pone en cierto.
  const hubeArrastrado = useRef(false);
  const giro = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const tenue = useTransform(x, [-220, -60, 0, 60, 220], [0, 1, 1, 1, 0]);
  const arrastrable = posicion === 0 && !quieto;

  return (
    <motion.div
      drag={arrastrable ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.5}
      dragConstraints={{ left: 0, right: 0 }}
      style={{
        x,
        rotate: giro,
        opacity: tenue,
        zIndex: 10 - posicion,
      }}
      initial={{ scale: 0.92, y: 14, opacity: 0 }}
      animate={{
        scale: 1 - posicion * 0.04,
        y: posicion * 10,
        opacity: 1,
        transition: { type: "spring", stiffness: 300, damping: 30 },
      }}
      exit={{
        x: x.get() < 0 ? -520 : 520,
        rotate: x.get() < 0 ? -22 : 22,
        opacity: 0,
        transition: { duration: 0.28 },
      }}
      onPointerDown={() => {
        hubeArrastrado.current = false;
      }}
      onDragStart={() => {
        hubeArrastrado.current = true;
      }}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > UMBRAL || Math.abs(info.velocity.x) > 480) {
          vibrar("toque");
          alSalir();
        }
      }}
      onTap={() => {
        if (!arrastrable || hubeArrastrado.current) return;
        vibrar("toque");
        document.documentElement.dataset.dir = "adelante";
        router.push(`/momento/${carta.momento.id}`);
      }}
      data-arriba={arrastrable || undefined}
      className={`tarjeta absolute inset-0 overflow-hidden ${arrastrable ? "gesto-propio" : ""}`}
    >
      {carta.portada ? (
        <Foto
          src={carta.portada.thumb_url ?? carta.portada.url}
          alt=""
          fill
          sizes="(max-width: 520px) 100vw, 480px"
          className="pointer-events-none object-cover"
          claseContenedor="absolute inset-0"
        />
      ) : (
        <span className="absolute inset-0 bg-gradient-to-br from-rosa-suave via-arena to-durazno" />
      )}

      <span className="absolute inset-0 bg-gradient-to-t from-[#1b1012]/85 via-[#1b1012]/15 to-transparent" />

      <span className="absolute inset-x-0 bottom-0 p-5">
        <span className="capitular block text-[#f6d9dd]">
          {ETIQUETA_TIPO[carta.momento.tipo]}
        </span>
        <span className="titulo mt-1.5 block text-[1.5rem] leading-tight text-white">
          {carta.momento.titulo}
        </span>
        <span className="mt-1 block text-[11px] text-white/70">
          {fechaBonita(carta.momento.fecha)}
        </span>
      </span>
    </motion.div>
  );
}
