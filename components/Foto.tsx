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

  // Si quien la usa ya coloca el hueco (absolute, fixed...), no se le añade
  // `relative`: las dos clases pesan igual y ganaba la nuestra, dejando el
  // hueco sin medidas y la foto sin pintar.
  const yaColocada = /\b(absolute|fixed|sticky|static)\b/.test(claseContenedor);

  return (
    <span
      className={`${yaColocada ? "" : "relative"} block overflow-hidden bg-arena ${claseContenedor}`}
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
