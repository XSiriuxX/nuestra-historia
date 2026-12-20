"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { vibrar } from "@/lib/haptica";

/**
 * La tira del borde derecho: se arrastra para recorrer la galería de golpe
 * y va enseñando el mes al que estás llegando.
 */
export default function BarraRapida({ etiquetas }: { etiquetas: { y: number; texto: string }[] }) {
  const [arrastrando, setArrastrando] = useState(false);
  const [texto, setTexto] = useState("");
  const [arriba, setArriba] = useState(0);
  const pista = useRef<HTMLDivElement>(null);
  const ultimo = useRef("");

  // Se esconde si no hay suficiente que recorrer
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const mirar = () =>
      setVisible(document.documentElement.scrollHeight > window.innerHeight * 2.2);
    mirar();
    window.addEventListener("resize", mirar);
    return () => window.removeEventListener("resize", mirar);
  }, [etiquetas]);

  useEffect(() => {
    if (!arrastrando) return;
    const mover = (e: PointerEvent) => {
      const caja = pista.current?.getBoundingClientRect();
      if (!caja) return;
      const razon = Math.min(1, Math.max(0, (e.clientY - caja.top) / caja.height));
      setArriba(razon * caja.height);
      const alto = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: razon * alto, behavior: "instant" });

      // el mes que toca a esa altura
      const y = razon * document.documentElement.scrollHeight;
      let actual = etiquetas[0]?.texto ?? "";
      for (const e2 of etiquetas) if (e2.y <= y) actual = e2.texto;
      if (actual !== ultimo.current) {
        ultimo.current = actual;
        vibrar("toque");
      }
      setTexto(actual);
    };
    const soltar = () => setArrastrando(false);
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [arrastrando, etiquetas]);

  if (!visible) return null;

  return (
    <div
      ref={pista}
      onPointerDown={(e) => {
        e.preventDefault();
        setArrastrando(true);
        vibrar("toque");
      }}
      style={{ touchAction: "none" }}
      className="fixed right-0 top-[22vh] z-40 h-[56vh] w-7 cursor-ns-resize"
      aria-hidden
    >
      <span
        className={`absolute right-1.5 top-0 h-full w-[3px] rounded-full transition-colors ${
          arrastrando ? "bg-rosa" : "bg-borde"
        }`}
      />

      <AnimatePresence>
        {arrastrando && texto && (
          <motion.span
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            style={{ top: arriba }}
            className="vidrio absolute right-7 -translate-y-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium text-tinta"
          >
            {texto}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
