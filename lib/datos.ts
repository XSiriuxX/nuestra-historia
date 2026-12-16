import { cache } from "react";
import { supabaseServidor } from "./supabase/server";
import { PAREJA } from "./pareja";
import { mismoDiaOtroAnio } from "./fechas";
import type { Ajustes, Cancion, Carta, Lugar, Medio, Momento, MomentoCompleto } from "./types";
import {
  CANCIONES_DEMO,
  CARTAS_DEMO,
  LUGARES_DEMO,
  MEDIOS_DEMO,
  MOMENTOS_DEMO,
} from "./demo";

const AJUSTES_POR_DEFECTO: Ajustes = {
  id: 1,
  nombre_a: PAREJA.nombreA,
  nombre_b: PAREJA.nombreB,
  fecha_inicio: PAREJA.fechaInicio,
  foto_portada: null,
};

export const getAjustes = cache(async function getAjustes(): Promise<Ajustes> {
  const sb = await supabaseServidor();
  if (!sb) return AJUSTES_POR_DEFECTO;
  const { data } = await sb.from("settings").select("*").eq("id", 1).maybeSingle();
  return (data as Ajustes) ?? AJUSTES_POR_DEFECTO;
})

export const getMomentos = cache(async function getMomentos(): Promise<Momento[]> {
  const sb = await supabaseServidor();
  if (!sb) return [...MOMENTOS_DEMO].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const { data } = await sb.from("moments").select("*").order("fecha", { ascending: false });
  return (data as Momento[]) ?? [];
})

export async function getMomento(id: string): Promise<MomentoCompleto | null> {
  const sb = await supabaseServidor();

  if (!sb) {
    const m = MOMENTOS_DEMO.find((x) => x.id === id);
    if (!m) return null;
    return {
      ...m,
      lugar: LUGARES_DEMO.find((l) => l.id === m.place_id) ?? null,
      cancion: CANCIONES_DEMO.find((c) => c.id === m.song_id) ?? null,
      medios: MEDIOS_DEMO.filter((f) => f.moment_id === m.id),
    };
  }

  const { data } = await sb.from("moments").select("*").eq("id", id).maybeSingle();
  if (!data) return null;
  const m = data as Momento;

  const [lugar, cancion, medios] = await Promise.all([
    m.place_id
      ? sb.from("places").select("*").eq("id", m.place_id).maybeSingle().then((r) => r.data as Lugar | null)
      : Promise.resolve(null),
    m.song_id
      ? sb.from("songs").select("*").eq("id", m.song_id).maybeSingle().then((r) => r.data as Cancion | null)
      : Promise.resolve(null),
    sb
      .from("media")
      .select("*")
      .eq("moment_id", m.id)
      .order("fecha", { ascending: true })
      .then((r) => (r.data as Medio[]) ?? []),
  ]);

  return { ...m, lugar, cancion, medios };
}

export const getMedios = cache(async function getMedios(limite?: number): Promise<Medio[]> {
  const sb = await supabaseServidor();
  if (!sb) {
    const l = [...MEDIOS_DEMO].sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
    return limite ? l.slice(0, limite) : l;
  }
  let q = sb.from("media").select("*").order("fecha", { ascending: false, nullsFirst: false });
  if (limite) q = q.limit(limite);
  const { data } = await q;
  return (data as Medio[]) ?? [];
})

export async function getMediosDeLugar(placeId: string): Promise<Medio[]> {
  const sb = await supabaseServidor();
  if (!sb) return MEDIOS_DEMO.filter((m) => m.place_id === placeId);
  const { data } = await sb.from("media").select("*").eq("place_id", placeId);
  return (data as Medio[]) ?? [];
}

export const getCanciones = cache(async function getCanciones(): Promise<Cancion[]> {
  const sb = await supabaseServidor();
  if (!sb) return CANCIONES_DEMO;
  const { data } = await sb.from("songs").select("*").order("orden").order("fecha");
  return (data as Cancion[]) ?? [];
})

export const getLugares = cache(async function getLugares(): Promise<Lugar[]> {
  const sb = await supabaseServidor();
  if (!sb) return LUGARES_DEMO;
  const { data } = await sb.from("places").select("*").order("fecha", { nullsFirst: false });
  return (data as Lugar[]) ?? [];
})

export const getCartas = cache(async function getCartas(): Promise<Carta[]> {
  const sb = await supabaseServidor();
  if (!sb) return CARTAS_DEMO;
  const { data } = await sb.from("letters").select("*").order("abrir_el");
  return (data as Carta[]) ?? [];
})

/** Una foto distinta cada dia, siempre la misma dentro del mismo dia. */
export async function getFotoDelDia(): Promise<Medio | null> {
  const medios = await getMedios();
  if (medios.length === 0) return null;
  const hoy = new Date();
  const semilla = hoy.getFullYear() * 1000 + hoy.getMonth() * 40 + hoy.getDate();
  return medios[semilla % medios.length];
}

/** Momentos de un mismo dia y mes de años anteriores. */
export async function getHoyHaceAnios(): Promise<Momento[]> {
  const momentos = await getMomentos();
  return momentos.filter((m) => mismoDiaOtroAnio(m.fecha));
}

export async function getMomentoAlAzar(): Promise<Momento | null> {
  const momentos = await getMomentos();
  if (momentos.length === 0) return null;
  return momentos[Math.floor(Math.random() * momentos.length)];
}

/** Solo los números de la portada: tres conteos, sin traer ninguna fila. */
export const getConteos = cache(async function getConteos() {
  const sb = await supabaseServidor();

  if (!sb) {
    const [momentos, medios, lugares] = await Promise.all([
      getMomentos(),
      getMedios(),
      getLugares(),
    ]);
    return {
      momentos: momentos.length,
      medios: medios.length,
      lugares: lugares.filter((l) => l.visitado).length,
    };
  }

  const [momentos, medios, lugares] = await Promise.all([
    sb.from("moments").select("id", { count: "exact", head: true }),
    sb.from("media").select("id", { count: "exact", head: true }),
    sb.from("places").select("id", { count: "exact", head: true }).eq("visitado", true),
  ]);

  return {
    momentos: momentos.count ?? 0,
    medios: medios.count ?? 0,
    lugares: lugares.count ?? 0,
  };
});
