"use client";

import { useEffect, useState } from "react";
import { CLAVE_QUIETO, cambiarMovimiento } from "@/lib/movimiento";

/** Un interruptor para apagar las animaciones, como hacen las webs cuidadosas. */
export default function AjusteMovimiento() {
  const [quieto, setQuieto] = useState(false);

  useEffect(() => {
    try {
      setQuieto(window.localStorage.getItem(CLAVE_QUIETO) === "1");
    } catch {
      setQuieto(false);
    }
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        const nuevo = !quieto;
        setQuieto(nuevo);
        cambiarMovimiento(nuevo);
      }}
      aria-pressed={quieto}
      className="text-[11px] uppercase tracking-[0.2em] text-tinta-suave/60 transition-colors active:text-tinta-suave"
    >
      {quieto ? "activar animaciones" : "menos movimiento"}
    </button>
  );
}
