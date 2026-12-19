import { ViewTransition } from "react";

/**
 * Envoltorio de cada pantalla. Hace que al cambiar de pestaña el contenido
 * entre y salga hacia el lado que toca: hacia la izquierda si avanzas,
 * hacia la derecha si vuelves.
 *
 * Va en cada page.tsx y no en el layout: los layouts no se desmontan al
 * navegar, así que ahí las animaciones de entrada y salida nunca saltan.
 */
const DIRECCION = {
  "nav-adelante": "nav-adelante",
  "nav-atras": "nav-atras",
  default: "none",
} as const;

export default function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={DIRECCION} exit={DIRECCION} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
