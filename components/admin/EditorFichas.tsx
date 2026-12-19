"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Images, Trash2 } from "lucide-react";
import Hoja from "./Hoja";
import { Area, Boton, Campo, Entrada, Lista } from "./Campos";
import SubidaAudio from "./SubidaAudio";
import BuscadorLugar from "./BuscadorLugar";
import SelectorFotos from "./SelectorFotos";
import { actualizarFila, borrarFilas, ligarFotos } from "@/lib/admin-cliente";
import { vibrar } from "@/lib/haptica";
import {
  ETIQUETA_TIPO,
  type Cancion,
  type Carta,
  type Lugar,
  type Momento,
  type TipoMomento,
} from "@/lib/types";

type Ficha = Momento | Cancion | Lugar | Carta;
type Clase = "momentos" | "canciones" | "lugares" | "cartas";

const TABLA: Record<Clase, string> = {
  momentos: "moments",
  canciones: "songs",
  lugares: "places",
  cartas: "letters",
};

function resumen(clase: Clase, x: Ficha): { titulo: string; abajo: string } {
  if (clase === "momentos") {
    const m = x as Momento;
    return { titulo: m.titulo, abajo: `${m.fecha} · ${ETIQUETA_TIPO[m.tipo]}` };
  }
  if (clase === "canciones") {
    const c = x as Cancion;
    return { titulo: c.titulo, abajo: c.artista };
  }
  if (clase === "lugares") {
    const l = x as Lugar;
    return {
      titulo: l.nombre,
      abajo: [l.ciudad, l.pais].filter(Boolean).join(", ") || `${l.lat.toFixed(3)}, ${l.lng.toFixed(3)}`,
    };
  }
  const c = x as Carta;
  return { titulo: c.titulo, abajo: `de ${c.de} · se abre el ${c.abrir_el}` };
}

export default function EditorFichas({
  clase,
  fichas,
  lugares = [],
  canciones = [],
}: {
  clase: Clase;
  fichas: Ficha[];
  lugares?: Lugar[];
  canciones?: Cancion[];
}) {
  const router = useRouter();
  const [abierta, setAbierta] = useState<Ficha | null>(null);
  const [borrador, setBorrador] = useState<Record<string, unknown>>({});
  const [trabajando, setTrabajando] = useState(false);
  const [eligiendoFotos, setEligiendoFotos] = useState(false);

  function abrir(x: Ficha) {
    setAbierta(x);
    setBorrador({ ...(x as unknown as Record<string, unknown>) });
  }

  const campo = (k: string) => (borrador[k] ?? "") as string;
  const poner = (k: string, v: unknown) => setBorrador((b) => ({ ...b, [k]: v }));

  async function guardar() {
    if (!abierta) return;
    const { id, ...resto } = borrador as { id: string } & Record<string, unknown>;
    // los vacíos se guardan como null, no como cadena vacía
    const limpio = Object.fromEntries(
      Object.entries(resto).map(([k, v]) => [k, v === "" ? null : v]),
    );
    setTrabajando(true);
    const ok = await actualizarFila(TABLA[clase], id, limpio);
    setTrabajando(false);
    if (!ok) return;
    toast.success("Guardado");
    vibrar("exito");
    setAbierta(null);
    router.refresh();
  }

  async function borrar() {
    if (!abierta) return;
    if (!confirm("¿Borrar esto? No se puede deshacer.")) return;
    setTrabajando(true);
    const ok = await borrarFilas(TABLA[clase], [(abierta as { id: string }).id]);
    setTrabajando(false);
    if (!ok) return;
    toast.success("Borrado");
    setAbierta(null);
    router.refresh();
  }

  if (fichas.length === 0) {
    return <p className="py-10 text-center text-sm text-tinta-suave">Todavía no hay nada aquí.</p>;
  }

  return (
    <div className="pb-16">
      <ul className="space-y-2">
        {fichas.map((x) => {
          const r = resumen(clase, x);
          return (
            <li key={(x as { id: string }).id}>
              <button
                type="button"
                onClick={() => abrir(x)}
                className="w-full rounded-xl border border-borde bg-marfil px-4 py-3 text-left active:bg-arena"
              >
                <span className="block truncate text-sm text-tinta">{r.titulo}</span>
                <span className="mt-0.5 block truncate text-xs text-tinta-suave">{r.abajo}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {clase === "momentos" && abierta && (
        <SelectorFotos
          momentId={(abierta as Momento).id}
          titulo={(abierta as Momento).titulo}
          abierto={eligiendoFotos}
          alConfirmar={async (ids) => {
            await ligarFotos((abierta as Momento).id, ids);
            router.refresh();
          }}
          alCerrar={() => setEligiendoFotos(false)}
        />
      )}

      <Hoja
        abierta={abierta !== null}
        titulo={abierta ? resumen(clase, abierta).titulo : ""}
        alCerrar={() => setAbierta(null)}
      >
        <form
          className="space-y-4 pb-4"
          onSubmit={(e) => {
            e.preventDefault();
            void guardar();
          }}
        >
          {clase === "momentos" && (
            <>
              <Campo etiqueta="Fecha">
                <Entrada type="date" required value={campo("fecha")} onChange={(e) => poner("fecha", e.target.value)} />
              </Campo>
              <Campo etiqueta="Título">
                <Entrada required value={campo("titulo")} onChange={(e) => poner("titulo", e.target.value)} />
              </Campo>
              <Campo etiqueta="Relato">
                <Area value={campo("relato")} onChange={(e) => poner("relato", e.target.value)} />
              </Campo>
              <Campo etiqueta="Tipo">
                <Lista value={campo("tipo")} onChange={(e) => poner("tipo", e.target.value as TipoMomento)}>
                  {Object.entries(ETIQUETA_TIPO).map(([v, t]) => (
                    <option key={v} value={v}>
                      {t}
                    </option>
                  ))}
                </Lista>
              </Campo>
              <Campo etiqueta="Lugar">
                <Lista value={campo("place_id")} onChange={(e) => poner("place_id", e.target.value)}>
                  <option value="">— ninguno —</option>
                  {lugares.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}
                </Lista>
              </Campo>
              <Campo etiqueta="Canción">
                <Lista value={campo("song_id")} onChange={(e) => poner("song_id", e.target.value)}>
                  <option value="">— ninguna —</option>
                  {canciones.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.titulo} · {c.artista}
                    </option>
                  ))}
                </Lista>
              </Campo>
              <label className="flex items-center gap-2.5 text-sm text-tinta">
                <input
                  type="checkbox"
                  checked={Boolean(borrador.destacado)}
                  onChange={(e) => poner("destacado", e.target.checked)}
                  className="size-4 accent-[var(--rosa)]"
                />
                Destacado
              </label>

              <button
                type="button"
                onClick={() => setEligiendoFotos(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-borde bg-marfil py-3 text-sm text-tinta active:bg-arena"
              >
                <Images size={16} className="text-rosa-profundo" aria-hidden />
                Elegir las fotos de este momento
              </button>
            </>
          )}

          {clase === "canciones" && (
            <>
              <Campo etiqueta="Título">
                <Entrada required value={campo("titulo")} onChange={(e) => poner("titulo", e.target.value)} />
              </Campo>
              <Campo etiqueta="Artista">
                <Entrada required value={campo("artista")} onChange={(e) => poner("artista", e.target.value)} />
              </Campo>
              <SubidaAudio
                url={(borrador.audio_url as string | null) ?? null}
                alCambiar={(d) => setBorrador((b) => ({ ...b, ...d }))}
              />
              <Campo etiqueta="ID de Spotify">
                <Entrada value={campo("spotify_id")} onChange={(e) => poner("spotify_id", e.target.value)} />
              </Campo>
              <Campo etiqueta="Por qué">
                <Area value={campo("motivo")} onChange={(e) => poner("motivo", e.target.value)} />
              </Campo>
              <Campo etiqueta="Fecha">
                <Entrada type="date" value={campo("fecha")} onChange={(e) => poner("fecha", e.target.value)} />
              </Campo>
            </>
          )}

          {clase === "lugares" && (
            <>
              <BuscadorLugar
                lat={Number(borrador.lat)}
                lng={Number(borrador.lng)}
                alElegir={(h) =>
                  setBorrador((b) => ({
                    ...b,
                    lat: h.lat,
                    lng: h.lng,
                    ciudad: b.ciudad || h.ciudad,
                    pais: b.pais || h.pais,
                  }))
                }
              />
              <Campo etiqueta="Nombre">
                <Entrada required value={campo("nombre")} onChange={(e) => poner("nombre", e.target.value)} />
              </Campo>
              <div className="grid grid-cols-2 gap-3">
                <Campo etiqueta="Ciudad">
                  <Entrada value={campo("ciudad")} onChange={(e) => poner("ciudad", e.target.value)} />
                </Campo>
                <Campo etiqueta="País">
                  <Entrada value={campo("pais")} onChange={(e) => poner("pais", e.target.value)} />
                </Campo>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Campo etiqueta="Latitud">
                  <Entrada
                    type="number"
                    step="any"
                    required
                    value={String(borrador.lat ?? "")}
                    onChange={(e) => poner("lat", Number(e.target.value))}
                  />
                </Campo>
                <Campo etiqueta="Longitud">
                  <Entrada
                    type="number"
                    step="any"
                    required
                    value={String(borrador.lng ?? "")}
                    onChange={(e) => poner("lng", Number(e.target.value))}
                  />
                </Campo>
              </div>
              <Campo etiqueta="Nota">
                <Area value={campo("nota")} onChange={(e) => poner("nota", e.target.value)} />
              </Campo>
              <label className="flex items-center gap-2.5 text-sm text-tinta">
                <input
                  type="checkbox"
                  checked={Boolean(borrador.visitado)}
                  onChange={(e) => poner("visitado", e.target.checked)}
                  className="size-4 accent-[var(--rosa)]"
                />
                Ya lo visitamos
              </label>
            </>
          )}

          {clase === "cartas" && (
            <>
              <Campo etiqueta="De">
                <Entrada required value={campo("de")} onChange={(e) => poner("de", e.target.value)} />
              </Campo>
              <Campo etiqueta="Título">
                <Entrada required value={campo("titulo")} onChange={(e) => poner("titulo", e.target.value)} />
              </Campo>
              <Campo etiqueta="Carta">
                <Area
                  className="min-h-56"
                  required
                  value={campo("cuerpo")}
                  onChange={(e) => poner("cuerpo", e.target.value)}
                />
              </Campo>
              <Campo etiqueta="Se abre el">
                <Entrada
                  type="date"
                  required
                  value={campo("abrir_el")}
                  onChange={(e) => poner("abrir_el", e.target.value)}
                />
              </Campo>
            </>
          )}

          <Boton cargando={trabajando}>Guardar</Boton>

          <button
            type="button"
            onClick={borrar}
            disabled={trabajando}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 py-2.5 text-sm text-red-500 active:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={15} /> Borrar
          </button>
        </form>
      </Hoja>
    </div>
  );
}
