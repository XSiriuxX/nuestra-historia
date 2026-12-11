import {
  differenceInCalendarDays,
  addDays,
  format,
  parseISO,
  isSameDay,
  getMonth,
  getDate,
} from "date-fns";
import { es } from "date-fns/locale";
import { HITOS_DIAS } from "./pareja";

export function diasJuntos(fechaInicio: string, hoy: Date = new Date()): number {
  return Math.max(0, differenceInCalendarDays(hoy, parseISO(fechaInicio)));
}

export function fechaBonita(iso: string): string {
  return format(parseISO(iso), "d 'de' MMMM 'de' yyyy", { locale: es });
}

export function fechaCorta(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy", { locale: es });
}

export function mesBonito(iso: string): string {
  const t = format(parseISO(iso), "MMMM yyyy", { locale: es });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export type Hito = { dias: number; fecha: Date; etiqueta: string; pasado: boolean };

/** Hitos por numero de dias (100, 365, 1000...) mas los aniversarios anuales. */
export function calcularHitos(fechaInicio: string, hoy: Date = new Date()): Hito[] {
  const inicio = parseISO(fechaInicio);
  const transcurridos = diasJuntos(fechaInicio, hoy);

  const porDias: Hito[] = HITOS_DIAS.map((dias) => ({
    dias,
    fecha: addDays(inicio, dias),
    etiqueta: dias === 365 ? "1 año juntos" : `${dias.toLocaleString("es")} días juntos`,
    pasado: transcurridos >= dias,
  }));

  const anios = Math.floor(transcurridos / 365) + 2;
  const porAnios: Hito[] = [];
  for (let n = 1; n <= anios; n++) {
    const fecha = new Date(inicio);
    fecha.setFullYear(inicio.getFullYear() + n);
    porAnios.push({
      dias: differenceInCalendarDays(fecha, inicio),
      fecha,
      etiqueta: n === 1 ? "Primer aniversario" : `${n} años`,
      pasado: hoy >= fecha,
    });
  }

  const todos = [...porDias, ...porAnios];
  const vistos = new Set<number>();
  return todos
    .filter((h) => (vistos.has(h.dias) ? false : (vistos.add(h.dias), true)))
    .sort((a, b) => a.dias - b.dias);
}

export function hitoDeHoy(fechaInicio: string, hoy: Date = new Date()): Hito | null {
  return calcularHitos(fechaInicio, hoy).find((h) => isSameDay(h.fecha, hoy)) ?? null;
}

export function proximoHito(fechaInicio: string, hoy: Date = new Date()): Hito | null {
  return calcularHitos(fechaInicio, hoy).find((h) => h.fecha > hoy) ?? null;
}

export function diasHasta(fecha: Date, hoy: Date = new Date()): number {
  return differenceInCalendarDays(fecha, hoy);
}

/** Mismo dia y mes, otro año: el "hoy hace un año". */
export function mismoDiaOtroAnio(iso: string, hoy: Date = new Date()): boolean {
  const d = parseISO(iso);
  return (
    getMonth(d) === getMonth(hoy) &&
    getDate(d) === getDate(hoy) &&
    d.getFullYear() < hoy.getFullYear()
  );
}

export function aniosDesde(iso: string, hoy: Date = new Date()): number {
  return hoy.getFullYear() - parseISO(iso).getFullYear();
}
