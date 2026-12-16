/**
 * Un toque corto en los momentos que lo merecen.
 * Funciona en Android y en navegadores que lo soportan; en iPhone
 * la API no está disponible y la llamada simplemente no hace nada.
 */
type Fuerza = "toque" | "exito" | "celebracion";

const PATRONES: Record<Fuerza, number | number[]> = {
  toque: 12,
  exito: [14, 40, 14],
  celebracion: [18, 50, 18, 50, 28],
};

export function vibrar(fuerza: Fuerza = "toque") {
  if (typeof window === "undefined") return;
  try {
    if (document.documentElement.classList.contains("quieto")) return;
    navigator.vibrate?.(PATRONES[fuerza]);
  } catch {
    /* no soportado */
  }
}
