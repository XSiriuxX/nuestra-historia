"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";
import { useMenosMovimiento } from "./movimiento";

const CLAVE = "nuestra-historia:giroscopio";

type EventoIOS = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied" | "default">;
};

/** En iPhone el giroscopio exige permiso; esto devuelve la función si existe. */
function pidePermiso() {
  if (typeof window === "undefined") return undefined;
  const E = window.DeviceOrientationEvent as EventoIOS | undefined;
  return typeof E?.requestPermission === "function" ? E.requestPermission.bind(E) : undefined;
}

const tope = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export type Inclinacion = {
  /** Píxeles a mover en horizontal, ya suavizados. Va directo a `style`. */
  x: MotionValue<number>;
  /** Píxeles a mover en vertical. */
  y: MotionValue<number>;
  /** true en iPhone mientras el permiso no se haya concedido nunca. */
  necesitaPermiso: boolean;
  /** Llamar desde un toque del usuario: abre el diálogo de iOS. */
  pedirPermiso: () => Promise<void>;
};

/**
 * Mueve algo según cómo inclines el teléfono.
 *
 * Devuelve valores de Motion, no estado de React, así que la pantalla no se
 * vuelve a renderizar con cada lectura del sensor (llegan unas 60 por segundo).
 */
export function useInclinacion(fuerza = 14): Inclinacion {
  const quieto = useMenosMovimiento();
  const [necesitaPermiso, setNecesitaPermiso] = useState(false);

  const crudoX = useMotionValue(0);
  const crudoY = useMotionValue(0);
  const muelle = { stiffness: 70, damping: 20, mass: 0.6 };
  const x = useSpring(crudoX, muelle);
  const y = useSpring(crudoY, muelle);

  const limpiar = useRef<(() => void) | null>(null);

  const escuchar = useCallback(() => {
    if (limpiar.current) return;

    const alMover = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0; // izquierda / derecha
      const beta = e.beta ?? 0; // adelante / atrás
      crudoX.set((tope(gamma, 28) / 28) * fuerza);
      crudoY.set((tope(beta - 45, 28) / 28) * fuerza * 0.7);
    };

    window.addEventListener("deviceorientation", alMover);
    limpiar.current = () => {
      window.removeEventListener("deviceorientation", alMover);
      limpiar.current = null;
    };
  }, [crudoX, crudoY, fuerza]);

  const pedirPermiso = useCallback(async () => {
    const pedir = pidePermiso();
    if (!pedir) return;
    try {
      const r = await pedir();
      if (r === "granted") {
        try {
          window.localStorage.setItem(CLAVE, "1");
        } catch {
          /* navegación privada */
        }
        escuchar();
      }
    } catch {
      /* el usuario lo cerró */
    } finally {
      setNecesitaPermiso(false);
    }
  }, [escuchar]);

  useEffect(() => {
    if (quieto || typeof window === "undefined") return;
    if (!("DeviceOrientationEvent" in window)) return;

    const pedir = pidePermiso();

    // Android y escritorio: se puede escuchar sin pedir nada
    if (!pedir) {
      escuchar();
      return () => limpiar.current?.();
    }

    let concedido = false;
    try {
      concedido = window.localStorage.getItem(CLAVE) === "1";
    } catch {
      concedido = false;
    }

    if (!concedido) {
      setNecesitaPermiso(true);
      return;
    }

    // Ya dijo que sí alguna vez: Safari solo deja volver a pedirlo dentro de un
    // gesto, y al estar concedido resuelve al instante y sin diálogo.
    const alPrimerToque = () => void pedirPermiso();
    window.addEventListener("pointerdown", alPrimerToque, { once: true });
    return () => {
      window.removeEventListener("pointerdown", alPrimerToque);
      limpiar.current?.();
    };
  }, [quieto, escuchar, pedirPermiso]);

  useEffect(() => {
    if (!quieto) return;
    limpiar.current?.();
    crudoX.set(0);
    crudoY.set(0);
  }, [quieto, crudoX, crudoY]);

  return { x, y, necesitaPermiso, pedirPermiso };
}
