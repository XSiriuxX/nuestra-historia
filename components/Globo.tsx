"use client";

import { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { useMenosMovimiento } from "@/lib/movimiento";
import type { Lugar } from "@/lib/types";

const LADO = 300;

/**
 * Un globo que gira solo, con vuestros lugares encendidos y la ruta
 * de vuestra historia trazada entre ellos por orden de fecha.
 */
export default function Globo({ lugares }: { lugares: Lugar[] }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const quieto = useMenosMovimiento();

  useEffect(() => {
    const canvas = lienzo.current;
    if (!canvas) return;

    const visitados = lugares
      .filter((l) => l.visitado)
      .sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""));

    const arcos = visitados.slice(0, -1).map((l, i) => ({
      from: [l.lat, l.lng] as [number, number],
      to: [visitados[i + 1].lat, visitados[i + 1].lng] as [number, number],
    }));

    let phi = visitados.length > 0 ? -((visitados[0].lng * Math.PI) / 180) - 1.6 : 0;
    let vivo = true;
    let cuadro = 0;

    const globo = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width: LADO * 2,
      height: LADO * 2,
      phi,
      theta: 0.24,
      dark: 0,
      diffuse: 1.05,
      mapSamples: 13000,
      mapBrightness: 4.4,
      baseColor: [0.98, 0.93, 0.91],
      markerColor: [0.906, 0.639, 0.675],
      glowColor: [0.98, 0.9, 0.88],
      arcColor: [0.79, 0.5, 0.54],
      arcWidth: 1.6,
      arcHeight: 0.28,
      markers: visitados.map((l) => ({
        location: [l.lat, l.lng] as [number, number],
        size: 0.075,
      })),
      arcs: arcos,
    });

    const girar = () => {
      if (!vivo) return;
      if (!quieto) {
        phi += 0.0032;
        globo.update({ phi });
      }
      cuadro = requestAnimationFrame(girar);
    };
    cuadro = requestAnimationFrame(girar);

    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      globo.destroy();
    };
  }, [lugares, quieto]);

  if (lugares.filter((l) => l.visitado).length === 0) return null;

  return (
    <div className="flex justify-center">
      <canvas
        ref={lienzo}
        aria-hidden
        style={{ width: LADO, height: LADO, maxWidth: "100%", aspectRatio: 1 }}
      />
    </div>
  );
}
