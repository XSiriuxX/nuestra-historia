"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Circle, MapPin, Trash2, X } from "lucide-react";
import Foto from "../Foto";
import Hoja from "./Hoja";
import { Area, Boton, Campo, Entrada, Lista } from "./Campos";
import { actualizarFila, actualizarVarias, borrarArchivos, borrarFilas } from "@/lib/admin-cliente";
import { vibrar } from "@/lib/haptica";
import LugaresDetectados from "./LugaresDetectados";
import type { Lugar, Medio, Momento } from "@/lib/types";

const POR_PAGINA = 60;

export default function EditorFotos({
  medios,
  momentos,
  lugares,
}: {
  medios: Medio[];
  momentos: Momento[];
  lugares: Lugar[];
}) {
  const router = useRouter();
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [seleccionando, setSeleccionando] = useState(false);
  const [elegidas, setElegidas] = useState<Set<string>>(new Set());
  const [editando, setEditando] = useState<Medio | null>(null);
  const [enLote, setEnLote] = useState<"lugar" | "momento" | "fecha" | null>(null);
  const [trabajando, setTrabajando] = useState(false);

  const porId = useMemo(() => new Map(medios.map((m) => [m.id, m])), [medios]);
  const nombreLugar = useMemo(() => new Map(lugares.map((l) => [l.id, l.nombre])), [lugares]);

  function alternar(id: string) {
    setElegidas((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  }

  function salirDeSeleccion() {
    setSeleccionando(false);
    setElegidas(new Set());
  }

  async function aplicarALote(campos: Record<string, unknown>, mensaje: string) {
    const ids = [...elegidas];
    if (ids.length === 0) return;
    setTrabajando(true);
    const ok = await actualizarVarias("media", ids, campos);
    setTrabajando(false);
    setEnLote(null);
    if (!ok) return;
    toast.success(mensaje);
    vibrar("exito");
    salirDeSeleccion();
    router.refresh();
  }

  async function borrarLote() {
    const ids = [...elegidas];
    if (ids.length === 0) return;
    if (!confirm(`¿Borrar ${ids.length} ${ids.length === 1 ? "foto" : "fotos"}? No se puede deshacer.`))
      return;
    setTrabajando(true);
    const ok = await borrarFilas("media", ids);
    if (ok) await borrarArchivos(ids.map((id) => porId.get(id)?.clave));
    setTrabajando(false);
    if (!ok) return;
    toast.success(`${ids.length} ${ids.length === 1 ? "foto borrada" : "fotos borradas"}`);
    salirDeSeleccion();
    router.refresh();
  }

  if (medios.length === 0) {
    return <p className="py-10 text-center text-sm text-tinta-suave">Todavía no hay nada subido.</p>;
  }

  return (
    <div className="pb-28">
      <LugaresDetectados medios={medios} lugares={lugares} />

      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-tinta-suave">
          {medios.length} {medios.length === 1 ? "archivo" : "archivos"}
        </p>
        <button
          type="button"
          onClick={() => (seleccionando ? salirDeSeleccion() : setSeleccionando(true))}
          className="rounded-full border border-borde px-3 py-1.5 text-xs text-tinta-suave active:bg-arena"
        >
          {seleccionando ? "Cancelar" : "Seleccionar"}
        </button>
      </div>

      <ul className="grid grid-cols-3 gap-1.5">
        {medios.slice(0, visibles).map((m) => {
          const elegida = elegidas.has(m.id);
          return (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => {
                  if (seleccionando) {
                    vibrar("toque");
                    alternar(m.id);
                  } else {
                    setEditando(m);
                  }
                }}
                className="relative block aspect-square w-full overflow-hidden rounded-lg"
              >
                <Foto
                  src={m.thumb_url ?? m.url}
                  alt={m.pie ?? ""}
                  fill
                  sizes="33vw"
                  claseContenedor="absolute inset-0"
                  className="object-cover"
                />
                {m.lat !== null && m.lat !== undefined && (
                  <MapPin
                    size={13}
                    className="absolute left-1 top-1 text-white drop-shadow"
                    aria-label="con ubicación"
                  />
                )}
                {seleccionando && (
                  <span className="absolute inset-0 grid place-items-center bg-tinta/25">
                    {elegida ? (
                      <CheckCircle2 size={24} className="text-white" />
                    ) : (
                      <Circle size={24} className="text-white/80" />
                    )}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {visibles < medios.length && (
        <button
          type="button"
          onClick={() => setVisibles((v) => v + POR_PAGINA)}
          className="mt-4 w-full rounded-full border border-borde py-2.5 text-sm text-tinta-suave active:bg-arena"
        >
          Ver más ({medios.length - visibles})
        </button>
      )}

      {/* Barra de acciones cuando hay fotos elegidas */}
      {seleccionando && elegidas.size > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-crema/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs text-tinta-suave">{elegidas.size} elegidas</span>
            <button
              type="button"
              onClick={salirDeSeleccion}
              className="flex items-center gap-1 text-xs text-tinta-suave"
            >
              <X size={13} /> quitar
            </button>
          </div>
          <div className="flex gap-2">
            {(["lugar", "momento", "fecha"] as const).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setEnLote(q)}
                className="flex-1 rounded-full border border-borde bg-marfil py-2.5 text-xs text-tinta active:bg-arena"
              >
                {q === "lugar" ? "Lugar" : q === "momento" ? "Momento" : "Fecha"}
              </button>
            ))}
            <button
              type="button"
              onClick={borrarLote}
              disabled={trabajando}
              aria-label="Borrar las elegidas"
              className="rounded-full border border-red-200 bg-red-50 px-3.5 text-red-500 active:bg-red-100 disabled:opacity-50"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      )}

      <HojaLote
        que={enLote}
        cantidad={elegidas.size}
        lugares={lugares}
        momentos={momentos}
        trabajando={trabajando}
        alCerrar={() => setEnLote(null)}
        alAplicar={aplicarALote}
      />

      <HojaFoto
        medio={editando}
        lugares={lugares}
        momentos={momentos}
        nombreLugar={nombreLugar}
        alCerrar={() => setEditando(null)}
      />
    </div>
  );
}

function HojaLote({
  que,
  cantidad,
  lugares,
  momentos,
  trabajando,
  alCerrar,
  alAplicar,
}: {
  que: "lugar" | "momento" | "fecha" | null;
  cantidad: number;
  lugares: Lugar[];
  momentos: Momento[];
  trabajando: boolean;
  alCerrar: () => void;
  alAplicar: (campos: Record<string, unknown>, mensaje: string) => void;
}) {
  const [valor, setValor] = useState("");

  const titulos = {
    lugar: "Poner un lugar",
    momento: "Asignar a un momento",
    fecha: "Cambiar la fecha",
  } as const;

  return (
    <Hoja
      abierta={que !== null}
      titulo={que ? `${titulos[que]} · ${cantidad}` : ""}
      alCerrar={() => {
        setValor("");
        alCerrar();
      }}
    >
      <form
        className="space-y-4 pb-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (que === "lugar") alAplicar({ place_id: valor || null }, "Lugar aplicado");
          if (que === "momento") alAplicar({ moment_id: valor || null }, "Momento aplicado");
          if (que === "fecha") alAplicar({ fecha: valor || null }, "Fecha aplicada");
          setValor("");
        }}
      >
        {que === "lugar" && (
          <Campo etiqueta="Lugar">
            <Lista value={valor} onChange={(e) => setValor(e.target.value)}>
              <option value="">— quitar el lugar —</option>
              {lugares.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
            </Lista>
          </Campo>
        )}
        {que === "momento" && (
          <Campo etiqueta="Momento">
            <Lista value={valor} onChange={(e) => setValor(e.target.value)}>
              <option value="">— quitar el momento —</option>
              {momentos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fecha} · {m.titulo}
                </option>
              ))}
            </Lista>
          </Campo>
        )}
        {que === "fecha" && (
          <Campo etiqueta="Fecha">
            <Entrada type="date" value={valor} onChange={(e) => setValor(e.target.value)} />
          </Campo>
        )}
        <Boton cargando={trabajando}>Aplicar a {cantidad}</Boton>
      </form>
    </Hoja>
  );
}

function HojaFoto({
  medio,
  lugares,
  momentos,
  nombreLugar,
  alCerrar,
}: {
  medio: Medio | null;
  lugares: Lugar[];
  momentos: Momento[];
  nombreLugar: Map<string, string>;
  alCerrar: () => void;
}) {
  const router = useRouter();
  const [trabajando, setTrabajando] = useState(false);
  const [f, setF] = useState({ pie: "", fecha: "", place_id: "", moment_id: "" });
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);

  // Al abrir otra foto se rellena el formulario con sus datos
  if (medio && cargadoDe !== medio.id) {
    setCargadoDe(medio.id);
    setF({
      pie: medio.pie ?? "",
      fecha: medio.fecha ?? "",
      place_id: medio.place_id ?? "",
      moment_id: medio.moment_id ?? "",
    });
  }

  async function guardar() {
    if (!medio) return;
    setTrabajando(true);
    const ok = await actualizarFila("media", medio.id, {
      pie: f.pie || null,
      fecha: f.fecha || null,
      place_id: f.place_id || null,
      moment_id: f.moment_id || null,
    });
    setTrabajando(false);
    if (!ok) return;
    toast.success("Guardado");
    vibrar("exito");
    alCerrar();
    router.refresh();
  }

  async function borrar() {
    if (!medio) return;
    if (!confirm("¿Borrar esta foto? No se puede deshacer.")) return;
    setTrabajando(true);
    const ok = await borrarFilas("media", [medio.id]);
    if (ok) await borrarArchivos([medio.clave]);
    setTrabajando(false);
    if (!ok) return;
    toast.success("Borrada");
    alCerrar();
    router.refresh();
  }

  return (
    <Hoja abierta={medio !== null} titulo="Editar foto" alCerrar={alCerrar}>
      {medio && (
        <div className="space-y-4 pb-4">
          <div className="relative h-44 w-full overflow-hidden rounded-2xl">
            <Foto
              src={medio.url}
              alt={medio.pie ?? ""}
              fill
              sizes="100vw"
              claseContenedor="absolute inset-0"
              className="object-cover"
            />
          </div>

          {medio.lat !== null && medio.lat !== undefined && (
            <p className="flex items-center gap-1.5 text-xs text-tinta-suave">
              <MapPin size={13} className="text-rosa-profundo" />
              {medio.lat.toFixed(5)}, {medio.lng?.toFixed(5)}
              {medio.place_id && nombreLugar.get(medio.place_id)
                ? ` · ${nombreLugar.get(medio.place_id)}`
                : " · sin lugar asignado"}
            </p>
          )}

          <Campo etiqueta="Pie de foto">
            <Area
              placeholder="Lo que estábamos haciendo…"
              value={f.pie}
              onChange={(e) => setF({ ...f, pie: e.target.value })}
            />
          </Campo>

          <Campo etiqueta="Fecha">
            <Entrada
              type="date"
              value={f.fecha}
              onChange={(e) => setF({ ...f, fecha: e.target.value })}
            />
          </Campo>

          <Campo etiqueta="Lugar">
            <Lista value={f.place_id} onChange={(e) => setF({ ...f, place_id: e.target.value })}>
              <option value="">— ninguno —</option>
              {lugares.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
            </Lista>
          </Campo>

          <Campo etiqueta="Momento">
            <Lista value={f.moment_id} onChange={(e) => setF({ ...f, moment_id: e.target.value })}>
              <option value="">— ninguno —</option>
              {momentos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fecha} · {m.titulo}
                </option>
              ))}
            </Lista>
          </Campo>

          <Boton cargando={trabajando} onClick={guardar}>
            Guardar
          </Boton>

          <button
            type="button"
            onClick={borrar}
            disabled={trabajando}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 py-2.5 text-sm text-red-500 active:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={15} /> Borrar foto
          </button>
        </div>
      )}
    </Hoja>
  );
}
