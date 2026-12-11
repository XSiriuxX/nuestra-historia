/**
 * Los datos de la pareja. Es lo unico que hay que tocar para
 * personalizar la app entera. Si existe una fila en la tabla
 * `settings` de Supabase, esos valores mandan sobre estos.
 */
export const PAREJA = {
  nombreA: "Giovanni",
  nombreB: "Sofía",
  nombreCompletoA: "Giovanni Céspedes Ecos",
  nombreCompletoB: "Sofía Marín Ruiz",
  /** Formato AAAA-MM-DD */
  fechaInicio: "2024-07-04",
  titulo: "Giovanni & Sofía",
  subtitulo: "todo lo que llevamos vivido",
} as const;

/** Hitos que se celebran solos en la portada y en la linea de tiempo. */
export const HITOS_DIAS = [100, 200, 300, 365, 500, 730, 1000, 1095, 1460, 1500, 1825, 2000];
