import { ViewTransition } from "react";

/**
 * Envoltorio de cada pantalla.
 *
 * No anima nada por sí mismo: quien se mueve es la raíz, con las reglas de
 * globals.css. Está aquí porque es lo que hace que React trate el cambio de
 * pantalla como una transición y le llegue la dirección que marca el enlace.
 */
export default function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
