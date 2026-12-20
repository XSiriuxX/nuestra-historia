"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPinPlus, Sparkles } from "lucide-react";
import Foto from "../Foto";
import { supabaseNavegador } from "@/lib/supabase/client";
import { agrupar, nombrarCoordenadas, type Grupo } from "@/lib/geo";
import { actualizarVarias } from "@/lib/admin-cliente";
import { vibrar } from "@/lib/haptica";
import Hoja from "./Hoja";
import { Boton, Campo, Entrada } from "./Campos";
import type { Lugar, Medio } from "@/lib/types";
import { buscarRepetido } from "@/lib/nombres";

/**
 * Junta las fotos que traen coordenadas pero no tienen lugar, y propone
 * crear un lugar por cada sitio donde se hicieron varias.
 */
export default function LugaresDetectados({
  medios,
  lugares,
}: {
  medios: Medio[];
  lugares: Lugar[];
}) {
  const router = useRouter();
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [f, setF] = useState({ nombre: "", ciudad: "", pais: "" });
  const [trabajando, setTrabajando] = useState(false);
  const [buscandoNombre, setBuscandoNombre] = useState(false);

  const porId = useMemo(() => new Map(medios.map((m) => [m.id, m])), [medios]);

  // Un sitio que ya tienes con ese nombre: mejor enganchar ahí que repetirlo.
  // Es justo así como salen dos "Ica": nombrando dos grupos distintos igual.
  const repetido = useMemo(
    () => buscarRepetido(f.nombre, lugares.map((l) => ({ id: l.id, etiqueta: l.nombre }))),
    [f.nombre, lugares],
  );

  const grupos = useMemo(() => {
    const sueltas = medios
      .filter((m) => !m.place_id && typeof m.lat === "number" && typeof m.lng === "number")
      .map((m) => ({ id: m.id, lat: m.lat as number, lng: m.lng as number, fecha: m.fecha }));
    return agrupar(sueltas).filter((g) => g.puntos.length >= 2);
  }, [medios]);

  if (grupos.length === 0) return null;

  async function abrir(g: Grupo) {
    setGrupo(g);
    setF({ nombre: "", ciudad: "", pais: "" });
    setBuscandoNombre(true);
    const sugerido = await nombrarCoordenadas(g.lat, g.lng);
    setBuscandoNombre(false);
    if (sugerido) {
      setF({
        nombre: sugerido.nombre,
        ciudad: sugerido.ciudad ?? "",
        pais: sugerido.pais ?? "",
      });
    }
  }

  /** Engancha las fotos del grupo a un lugar que ya existe. */
  async function engancharA(id: string, nombre: string) {
    if (!grupo) return;
    setTrabajando(true);
    const ok = await actualizarVarias(
      "media",
      grupo.puntos.map((p) => p.id),
      { place_id: id },
    );
    setTrabajando(false);
    if (!ok) return;
    toast.success(`${grupo.puntos.length} fotos enganchadas a "${nombre}"`);
    vibrar("exito");
    setGrupo(null);
    router.refresh();
  }

  async function crear() {
    if (!grupo) return;
    const sb = supabaseNavegador();
    if (!sb) return toast.error("Falta configurar Supabase");
    if (!f.nombre.trim()) return toast.error("Ponle un nombre al sitio");
    if (repetido) {
      return toast.error(`Ya tienes "${repetido.etiqueta}"`, {
        description: "Engánchalas ahí en vez de crear otro igual.",
      });
    }

    setTrabajando(true);
    const fechas = grupo.puntos.map((p) => p.fecha).filter(Boolean).sort() as string[];

    const { data, error } = await sb
      .from("places")
      .insert({
        nombre: f.nombre.trim(),
        ciudad: f.ciudad.trim() || null,
        pais: f.pais.trim() || null,
        lat: Number(grupo.lat.toFixed(6)),
        lng: Number(grupo.lng.toFixed(6)),
        visitado: true,
        fecha: fechas[0] ?? null,
      })
      .select("id")
      .single();

    if (error || !data) {
      setTrabajando(false);
      return toast.error(error?.message ?? "No se pudo crear el lugar");
    }

    const ok = await actualizarVarias(
      "media",
      grupo.puntos.map((p) => p.id),
      { place_id: data.id },
    );
    setTrabajando(false);
    if (!ok) return;

    toast.success(`"${f.nombre.trim()}" creado con ${grupo.puntos.length} fotos`);
    vibrar("exito");
    setGrupo(null);
    router.refresh();
  }

  return (
    <section className="mb-5 rounded-2xl border border-rosa/40 bg-rosa-suave/40 p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-tinta">
        <Sparkles size={15} className="text-rosa-profundo" aria-hidden />
        Sitios encontrados en las fotos
      </p>
      <p className="mt-1 text-xs text-tinta-suave">
        {grupos.length === 1
          ? "Hay un sitio donde se tomaron varias fotos."
          : `Hay ${grupos.length} sitios donde se tomaron varias fotos.`}{" "}
        Toca «nombrar», escribe cómo se llama y esas fotos quedan ligadas a ese
        lugar en el mapa.
      </p>

      <ul className="mt-3 space-y-2">
        {grupos.slice(0, 6).map((g) => (
          <li key={`${g.lat},${g.lng}`}>
            <button
              type="button"
              onClick={() => abrir(g)}
              className="w-full rounded-xl border border-borde bg-marfil p-3 text-left active:bg-arena"
            >
              <span className="flex items-center gap-2.5">
                <MapPinPlus size={15} className="shrink-0 text-rosa-profundo" aria-hidden />
                <span className="min-w-0 flex-1 text-sm text-tinta">
                  Estas {g.puntos.length} fotos se tomaron aquí
                </span>
                <span className="shrink-0 rounded-full bg-rosa px-3 py-1 text-xs font-medium text-white">
                  nombrar
                </span>
              </span>

              <span className="mt-2.5 flex gap-1.5 overflow-hidden">
                {g.puntos.slice(0, 4).map((p) => {
                  const m = porId.get(p.id);
                  return m ? (
                    <span
                      key={p.id}
                      className="relative size-12 shrink-0 overflow-hidden rounded-lg"
                    >
                      <Foto
                        src={m.thumb_url ?? m.url}
                        alt=""
                        fill
                        sizes="56px"
                        claseContenedor="absolute inset-0"
                        className="object-cover"
                      />
                    </span>
                  ) : null;
                })}
                {g.puntos.length > 4 && (
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-arena text-xs text-tinta-suave">
                    +{g.puntos.length - 4}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Hoja
        abierta={grupo !== null}
        titulo={grupo ? `Nuevo lugar · ${grupo.puntos.length} fotos` : ""}
        alCerrar={() => setGrupo(null)}
      >
        <form
          className="space-y-4 pb-4"
          onSubmit={(e) => {
            e.preventDefault();
            void crear();
          }}
        >
          {grupo && (
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {grupo.puntos.map((p) => {
                const m = porId.get(p.id);
                return m ? (
                  <span
                    key={p.id}
                    className="relative size-24 shrink-0 overflow-hidden rounded-xl"
                  >
                    <Foto
                      src={m.thumb_url ?? m.url}
                      alt=""
                      fill
                      sizes="96px"
                      claseContenedor="absolute inset-0"
                      className="object-cover"
                    />
                  </span>
                ) : null;
              })}
            </div>
          )}

          <Campo etiqueta="¿Cómo se llama este sitio?">
            <Entrada
              required
              autoFocus
              placeholder={buscandoNombre ? "mirando qué hay ahí…" : "La cafetería de siempre"}
              value={f.nombre}
              onChange={(e) => setF({ ...f, nombre: e.target.value })}
            />
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Ciudad">
              <Entrada value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} />
            </Campo>
            <Campo etiqueta="País">
              <Entrada value={f.pais} onChange={(e) => setF({ ...f, pais: e.target.value })} />
            </Campo>
          </div>
          <p className="text-[11px] text-tinta-suave">
            Se guardará en {grupo?.lat.toFixed(5)}, {grupo?.lng.toFixed(5)} y las{" "}
            {grupo?.puntos.length} fotos quedarán enganchadas a él.
            {lugares.length > 0 && " Las fotos cerca de un lugar que ya existe se enganchan solas al subirlas."}
          </p>
          {repetido && (
            <button
              type="button"
              disabled={trabajando}
              onClick={() => void engancharA(repetido.id, repetido.etiqueta)}
              className="w-full rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 text-left text-sm text-tinta active:bg-oro/20 disabled:opacity-60"
            >
              <span className="block font-medium">Ya tienes «{repetido.etiqueta}»</span>
              <span className="mt-0.5 block text-[11px] text-tinta-suave">
                Engancha estas {grupo?.puntos.length} fotos ahí en vez de crear otro igual.
              </span>
            </button>
          )}

          <Boton cargando={trabajando}>Crear el lugar</Boton>
        </form>
      </Hoja>
    </section>
  );
}
