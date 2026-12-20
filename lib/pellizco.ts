"use client";

import { useEffect, useRef, useState } from "react";

const CLAVE = "nuestra-historia:columnas";
const COLUMNAS = [1, 2, 3, 4] as const;
export type Columnas = (typeof COLUMNAS)[number];

const distancia = (t: TouchList) =>
  Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

/**
 * Pellizcar para cambiar cuántas fotos caben por fila, como en Fotos del
 * iPhone: juntar los dedos enseña más, separarlos enseña menos y más grandes.
 */
export function usePellizco(porDefecto: Columnas = 3) {
  const [columnas, setColumnas] = useState<Columnas>(porDefecto);
  const zona = useRef<HTMLDivElement>(null);
  const inicio = useRef<number | null>(null);
  const alEmpezar = useRef<Columnas>(porDefecto);

  useEffect(() => {
    try {
      const guardado = Number(window.localStorage.getItem(CLAVE));
      if (COLUMNAS.includes(guardado as Columnas)) setColumnas(guardado as Columnas);
    } catch {
      /* navegación privada */
    }
  }, []);

  useEffect(() => {
    const el = zona.current;
    if (!el) return;

    const empezar = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      inicio.current = distancia(e.touches);
      alEmpezar.current = columnas;
    };

    const mover = (e: TouchEvent) => {
      if (e.touches.length !== 2 || inicio.current === null) return;
      e.preventDefault(); // si no, iOS hace zoom a la página entera
      const razon = distancia(e.touches) / inicio.current;
      // separar los dedos = menos columnas = fotos más grandes
      const salto = razon > 1.25 ? -1 : razon < 0.8 ? 1 : 0;
      if (salto === 0) return;
      const destino = Math.min(4, Math.max(1, alEmpezar.current + salto)) as Columnas;
      setColumnas((previo) => {
        if (previo === destino) return previo;
        try {
          window.localStorage.setItem(CLAVE, String(destino));
        } catch {
          /* da igual */
        }
        return destino;
      });
    };

    const terminar = () => {
      inicio.current = null;
    };

    el.addEventListener("touchstart", empezar, { passive: true });
    el.addEventListener("touchmove", mover, { passive: false });
    el.addEventListener("touchend", terminar, { passive: true });
    el.addEventListener("touchcancel", terminar, { passive: true });
    return () => {
      el.removeEventListener("touchstart", empezar);
      el.removeEventListener("touchmove", mover);
      el.removeEventListener("touchend", terminar);
      el.removeEventListener("touchcancel", terminar);
    };
  }, [columnas]);

  return { columnas, zona, setColumnas };
}
