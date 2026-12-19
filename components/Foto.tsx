"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * Una foto que nunca aparece de golpe: hueco cálido reservado,
 * y la imagen entra con un fundido y un punto de escala.
 */
export default function Foto({
  className = "",
  claseContenedor = "",
  ...props
}: ImageProps & { claseContenedor?: string }) {
  const [cargada, setCargada] = useState(false);

  return (
    <span
      className={`relative block overflow-hidden bg-arena ${claseContenedor}`}
      aria-hidden={props.alt === "" ? true : undefined}
    >
      <span
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          cargada ? "opacity-0" : "opacity-100 esqueleto"
        }`}
      />
      <Image
        {...props}
        onLoad={(e) => {
          setCargada(true);
          props.onLoad?.(e);
        }}
        className={`${className} transition-[opacity,transform,filter] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          cargada ? "scale-100 opacity-100 blur-0" : "scale-[1.04] opacity-0 blur-md"
        }`}
      />
    </span>
  );
}
