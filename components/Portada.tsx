"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Foto from "./Foto";
import TextoRevelado from "./TextoRevelado";

function saludoDeAhora() {
  const h = new Date().getHours();
  if (h < 6) return "aún despiertos";
  if (h < 13) return "buenos días";
  if (h < 20) return "buenas tardes";
  return "buenas noches";
}

/**
 * Portada a pantalla completa: la foto sube a la mitad de velocidad
 * que el texto y se amplía un poco mientras haces scroll.
 */
export default function Portada({
  src,
  titulo,
  desde,
}: {
  src: string | null;
  titulo: string;
  desde: string;
}) {
  const marco = useRef<HTMLDivElement>(null);
  const [saludo, setSaludo] = useState("nuestra historia");

  useEffect(() => setSaludo(saludoDeAhora()), []);

  const { scrollYProgress } = useScroll({
    target: marco,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "26%"]);
  const escala = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const opacidadTexto = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const subeTexto = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  return (
    <div ref={marco} className="relative h-[78dvh] w-full overflow-hidden">
      <motion.div style={{ y, scale: escala }} className="absolute inset-0 -z-10">
        {src ? (
          <Foto
            src={src}
            alt=""
            fill
            priority
            sizes="(max-width: 520px) 100vw, 520px"
            className="object-cover"
            claseContenedor="absolute inset-0 h-full w-full"
          />
        ) : (
          <span className="absolute inset-0 bg-gradient-to-br from-rosa-suave via-arena to-durazno" />
        )}
      </motion.div>

      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1b1012]/85 via-[#1b1012]/25 to-[#1b1012]/35"
      />

      <motion.div
        style={{ opacity: opacidadTexto, y: subeTexto }}
        className="absolute inset-x-0 bottom-0 px-6 pb-12"
      >
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="capitular text-[#f0c3c7]"
        >
          {saludo}
        </motion.p>

        <TextoRevelado
          texto={titulo}
          retraso={0.25}
          className="titulo mt-3 text-[3.3rem] leading-[1.02] text-[#fdf6f3] drop-shadow-[0_2px_20px_rgba(0,0,0,0.35)]"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.9 }}
          className="mt-3 text-sm text-[#e6cfcd]"
        >
          Desde el {desde}
        </motion.p>
      </motion.div>

      <motion.span
        aria-hidden
        style={{ opacity: opacidadTexto }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute inset-x-0 bottom-4 text-center text-[10px] uppercase tracking-[0.25em] text-[#e6cfcd]/60"
      >
        desliza
      </motion.span>
    </div>
  );
}
