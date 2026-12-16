"use client";

import { useEffect, useState } from "react";

export const CLAVE_QUIETO = "nuestra-historia:menos-movimiento";

/** Lee la preferencia del sistema y el ajuste propio de la app. */
export function useMenosMovimiento() {
  const [quieto, setQuieto] = useState(false);

  useEffect(() => {
    const sistema = window.matchMedia("(prefers-reduced-motion: reduce)");

    const leer = () => {
      let propio = false;
      try {
        propio = window.localStorage.getItem(CLAVE_QUIETO) === "1";
      } catch {
        propio = false;
      }
      const valor = propio || sistema.matches;
      setQuieto(valor);
      document.documentElement.classList.toggle("quieto", valor);
    };

    leer();
    sistema.addEventListener("change", leer);
    window.addEventListener("storage", leer);
    window.addEventListener("movimiento-cambiado", leer);

    return () => {
      sistema.removeEventListener("change", leer);
      window.removeEventListener("storage", leer);
      window.removeEventListener("movimiento-cambiado", leer);
    };
  }, []);

  return quieto;
}

export function cambiarMovimiento(quieto: boolean) {
  try {
    window.localStorage.setItem(CLAVE_QUIETO, quieto ? "1" : "0");
  } catch {
    /* modo privado */
  }
  document.documentElement.classList.toggle("quieto", quieto);
  window.dispatchEvent(new Event("movimiento-cambiado"));
}
