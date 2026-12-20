/** Para comparar nombres sin que estorben tildes, mayúsculas ni espacios. */
export function normalizar(nombre: string): string {
  return nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/** El primero de la lista que se llame igual, aunque esté escrito distinto. */
export function buscarRepetido<T extends { id: string; etiqueta: string }>(
  nombre: string,
  lista: T[],
): T | null {
  const buscado = normalizar(nombre);
  if (buscado.length < 2) return null;
  return lista.find((o) => normalizar(o.etiqueta) === buscado) ?? null;
}
