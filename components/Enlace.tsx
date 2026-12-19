"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Un enlace que, antes de navegar, deja apuntado en el `<html>` hacia dónde
 * va. El CSS lo lee para decidir si la pantalla sale por la izquierda o por
 * la derecha: es la forma de que la transición tenga dirección, en vez de
 * depender de que el tipo de transición llegue hasta la hoja de estilos.
 */
export default function Enlace({
  direccion,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { direccion?: "adelante" | "atras" }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        if (direccion) document.documentElement.dataset.dir = direccion;
        onClick?.(e);
      }}
    />
  );
}
