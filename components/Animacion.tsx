"use client";

import dynamicImport from "next/dynamic";

/**
 * El motor de Lottie pesa, así que solo se descarga cuando algo va a animarse.
 * Usamos la versión svg, que trae una copia más pequeña del motor.
 */
const LottieSvg = dynamicImport(() => import("lottie-react").then((m) => m.LottieSvg), {
  ssr: false,
});

export type NombreAnimacion = "confeti" | "estrella" | "sobre";

export default function Animacion({
  nombre,
  bucle = false,
  alTerminar,
  className = "",
}: {
  nombre: NombreAnimacion;
  bucle?: boolean;
  alTerminar?: () => void;
  className?: string;
}) {
  // La librería trae su propia clase `lottie-display` con position y width
  // propios, así que el tamaño y la posición van en un envoltorio nuestro.
  return (
    <span className={className} style={{ display: "block" }} aria-hidden>
      <LottieSvg
        src={`/lottie/${nombre}.json`}
        loop={bucle}
        autoplay
        subscriptions={alTerminar ? { complete: alTerminar } : undefined}
        style={{ width: "100%", height: "100%" }}
      />
    </span>
  );
}
