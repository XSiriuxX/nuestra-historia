"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Hoja from "./Hoja";
import BuscadorLugar from "./BuscadorLugar";
import { Boton, Campo, Entrada, Lista } from "./Campos";
import { supabaseNavegador } from "@/lib/supabase/client";
import { vibrar } from "@/lib/haptica";
import { ETIQUETA_TIPO, type TipoMomento } from "@/lib/types";
import { buscarRepetido } from "@/lib/nombres";

const NUEVO = "__nuevo__";

export type Opcion = { id: string; etiqueta: string };

const TABLA = { lugar: "places", cancion: "songs", momento: "moments" } as const;
const TITULO = {
  lugar: "Un lugar nuevo",
  cancion: "Una canción nueva",
  momento: "Un momento nuevo",
} as const;

/**
 * Una lista de lo que ya existe, con la opción de crear uno ahí mismo:
 * así no hay que salirse a otra pestaña a medio rellenar un formulario.
 */
export default function ListaConCrear({
  tipo,
  etiqueta,
  vacio,
  opciones,
  valor,
  alCambiar,
}: {
  tipo: "lugar" | "cancion" | "momento";
  etiqueta: string;
  vacio: string;
  opciones: Opcion[];
  valor: string;
  alCambiar: (id: string) => void;
}) {
  const router = useRouter();
  const [abierta, setAbierta] = useState(false);
  const [creando, setCreando] = useState(false);
  const [nuevas, setNuevas] = useState<Opcion[]>([]);
  const [f, setF] = useState({
    nombre: "",
    ciudad: "",
    pais: "",
    lat: null as number | null,
    lng: null as number | null,
    artista: "",
    dedicada_por: "ambos",
    fecha: "",
    tipoMomento: "momento" as TipoMomento,
  });

  const todas = [...opciones, ...nuevas];
  // Si ya existe uno que se llama igual, mejor usar ese que crear otro
  const repetido = buscarRepetido(f.nombre, todas);

  async function crear() {
    const sb = supabaseNavegador();
    if (!sb) return toast.error("Falta configurar Supabase");
    if (!f.nombre.trim()) return toast.error("Hace falta un nombre");
    if (repetido) {
      return toast.error(`Ya existe "${repetido.etiqueta}"`, {
        description: "Úsalo en vez de crear otro igual.",
      });
    }

    let fila: Record<string, unknown>;
    let etiquetaNueva: string;

    if (tipo === "lugar") {
      if (f.lat === null || f.lng === null) {
        return toast.error("Busca el sitio arriba para tener sus coordenadas");
      }
      fila = {
        nombre: f.nombre.trim(),
        ciudad: f.ciudad.trim() || null,
        pais: f.pais.trim() || null,
        lat: f.lat,
        lng: f.lng,
        visitado: true,
      };
      etiquetaNueva = f.nombre.trim();
    } else if (tipo === "cancion") {
      if (!f.artista.trim()) return toast.error("Falta el artista");
      fila = {
        titulo: f.nombre.trim(),
        artista: f.artista.trim(),
        dedicada_por: f.dedicada_por,
      };
      etiquetaNueva = `${f.nombre.trim()} — ${f.artista.trim()}`;
    } else {
      if (!f.fecha) return toast.error("Falta la fecha");
      fila = { titulo: f.nombre.trim(), fecha: f.fecha, tipo: f.tipoMomento };
      etiquetaNueva = `${f.fecha} · ${f.nombre.trim()}`;
    }

    setCreando(true);
    const { data, error } = await sb.from(TABLA[tipo]).insert(fila).select("id").single();
    setCreando(false);

    if (error || !data) return toast.error(error?.message ?? "No se pudo crear");

    const id = data.id as string;
    setNuevas((v) => [...v, { id, etiqueta: etiquetaNueva }]);
    alCambiar(id);
    toast.success(`"${etiquetaNueva}" creado y elegido`);
    vibrar("exito");
    setAbierta(false);
    setF({ ...f, nombre: "", ciudad: "", pais: "", lat: null, lng: null, artista: "" });
    router.refresh();
  }

  return (
    <>
      <Campo etiqueta={etiqueta}>
        <Lista
          value={valor}
          onChange={(e) => {
            if (e.target.value === NUEVO) {
              setAbierta(true);
              return;
            }
            alCambiar(e.target.value);
          }}
        >
          <option value="">{vacio}</option>
          {todas.map((o) => (
            <option key={o.id} value={o.id}>
              {o.etiqueta}
            </option>
          ))}
          <option value={NUEVO}>
            ＋ Crear {tipo === "lugar" ? "un lugar" : tipo === "cancion" ? "una canción" : "un momento"} nuevo…
          </option>
        </Lista>
      </Campo>

      <Hoja abierta={abierta} titulo={TITULO[tipo]} alCerrar={() => setAbierta(false)}>
        <form
          className="space-y-4 pb-4"
          onSubmit={(e) => {
            e.preventDefault();
            void crear();
          }}
        >
          {tipo === "lugar" && (
            <BuscadorLugar
              lat={f.lat}
              lng={f.lng}
              alElegir={(h) =>
                setF((v) => ({
                  ...v,
                  nombre: v.nombre || h.nombre,
                  ciudad: v.ciudad || (h.ciudad ?? ""),
                  pais: v.pais || (h.pais ?? ""),
                  lat: h.lat,
                  lng: h.lng,
                }))
              }
            />
          )}

          {tipo === "momento" && (
            <Campo etiqueta="Fecha">
              <Entrada
                type="date"
                required
                value={f.fecha}
                onChange={(e) => setF({ ...f, fecha: e.target.value })}
              />
            </Campo>
          )}

          <Campo etiqueta={tipo === "lugar" ? "Nombre del sitio" : "Título"}>
            <Entrada
              required
              autoFocus
              value={f.nombre}
              onChange={(e) => setF({ ...f, nombre: e.target.value })}
            />
          </Campo>

          {tipo === "lugar" && (
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Ciudad">
                <Entrada value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} />
              </Campo>
              <Campo etiqueta="País">
                <Entrada value={f.pais} onChange={(e) => setF({ ...f, pais: e.target.value })} />
              </Campo>
            </div>
          )}

          {tipo === "cancion" && (
            <>
              <Campo etiqueta="Artista">
                <Entrada
                  required
                  value={f.artista}
                  onChange={(e) => setF({ ...f, artista: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="Quién se la dedica a quién">
                <Lista
                  value={f.dedicada_por}
                  onChange={(e) => setF({ ...f, dedicada_por: e.target.value })}
                >
                  <option value="ambos">De los dos</option>
                  <option value="a">Él a ella</option>
                  <option value="b">Ella a él</option>
                </Lista>
              </Campo>
            </>
          )}

          {tipo === "momento" && (
            <Campo etiqueta="Tipo">
              <Lista
                value={f.tipoMomento}
                onChange={(e) => setF({ ...f, tipoMomento: e.target.value as TipoMomento })}
              >
                {Object.entries(ETIQUETA_TIPO).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </Lista>
            </Campo>
          )}

          {repetido && (
            <button
              type="button"
              onClick={() => {
                alCambiar(repetido.id);
                setAbierta(false);
                toast.success(`Usando "${repetido.etiqueta}"`);
              }}
              className="w-full rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 text-left text-sm text-tinta active:bg-oro/20"
            >
              <span className="block font-medium">Ya existe «{repetido.etiqueta}»</span>
              <span className="mt-0.5 block text-[11px] text-tinta-suave">
                Tócalo para usar ese y no crear uno repetido.
              </span>
            </button>
          )}

          <Boton cargando={creando}>Crear y elegirlo</Boton>
          <p className="text-[11px] text-tinta-suave">
            Se crea con lo básico y queda elegido aquí. El resto lo puedes rellenar luego desde
            Editar.
          </p>
        </form>
      </Hoja>
    </>
  );
}
