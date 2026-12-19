"use client";

import { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { useMenosMovimiento } from "@/lib/movimiento";
import type { Lugar } from "@/lib/types";

const LADO = 300;

/** Supabase puede devolver las coordenadas como texto, y una mala no se pinta. */
function punto(l: Lugar): [number, number] | null {
  const lat = Number(l.lat);
  const lng = Number(l.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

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
      .filter((l) => l.visitado && punto(l) !== null)
      .sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""));

    const arcos = visitados.slice(0, -1).map((l, i) => ({
      from: punto(l)!,
      to: punto(visitados[i + 1])!,
    }));

    let phi = visitados.length > 0 ? -((punto(visitados[0])![1] * Math.PI) / 180) - 1.6 : 0;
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
      // cobe espera [latitud, longitud], en ese orden
      markers: visitados.map((l) => ({ location: punto(l)!, size: 0.075 })),
      arcs: arcos,
    });

    let aLaVista = true;
    const mirador = new IntersectionObserver(
      ([e]) => {
        aLaVista = e.isIntersecting;
      },
      { threshold: 0.05 },
    );
    mirador.observe(canvas);

    const girar = () => {
      if (!vivo) return;
      if (!quieto && aLaVista) {
        phi += 0.0032;
        globo.update({ phi });
      }
      cuadro = requestAnimationFrame(girar);
    };
    cuadro = requestAnimationFrame(girar);

    return () => {
      vivo = false;
      mirador.disconnect();
      cancelAnimationFrame(cuadro);
      globo.destroy();
    };
  }, [lugares, quieto]);

  if (lugares.filter((l) => l.visitado && punto(l) !== null).length === 0) return null;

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
