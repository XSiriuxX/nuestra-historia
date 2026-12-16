/**
 * Un toque corto en los momentos que lo merecen.
 *
 * Safari nunca implementó navigator.vibrate, así que en iPhone no hay
 * vibración por la vía normal. Desde iOS 18, un <input type="checkbox" switch>
 * sí dispara el motor háptico del sistema al pulsarlo: creamos uno escondido,
 * lo pulsamos y lo quitamos. Solo funciona dentro de un gesto del usuario,
 * que es justo donde lo llamamos.
 */
type Fuerza = "toque" | "exito" | "celebracion";

const REPETICIONES: Record<Fuerza, number> = { toque: 1, exito: 2, celebracion: 3 };
const PATRONES: Record<Fuerza, number | number[]> = {
  toque: 12,
  exito: [14, 40, 14],
  celebracion: [18, 50, 18, 50, 28],
};

function golpeIOS() {
  const etiqueta = document.createElement("label");
  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.setAttribute("switch", "");
  etiqueta.appendChild(casilla);
  etiqueta.setAttribute("aria-hidden", "true");
  etiqueta.style.cssText =
    "position:fixed;top:-100px;left:-100px;width:1px;height:1px;opacity:0;pointer-events:none";
  document.body.appendChild(etiqueta);
  etiqueta.click();
  requestAnimationFrame(() => etiqueta.remove());
}

/** ¿Este navegador trae el interruptor con háptica de iOS 18? */
function hayInterruptorIOS() {
  try {
    const i = document.createElement("input");
    i.type = "checkbox";
    i.setAttribute("switch", "");
    return "switch" in i;
  } catch {
    return false;
  }
}

export function vibrar(fuerza: Fuerza = "toque") {
  if (typeof window === "undefined") return;
  if (document.documentElement.classList.contains("quieto")) return;

  try {
    if (typeof navigator.vibrate === "function" && navigator.vibrate(PATRONES[fuerza])) {
      return;
    }
  } catch {
    /* seguimos con el truco de iOS */
  }

  if (!hayInterruptorIOS()) return;

  const veces = REPETICIONES[fuerza];
  for (let n = 0; n < veces; n++) {
    setTimeout(golpeIOS, n * 90);
  }
}
