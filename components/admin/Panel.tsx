"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, SlidersHorizontal } from "lucide-react";
import BuscadorLugar from "./BuscadorLugar";
import VerLaApp from "./VerLaApp";
import { buscarRepetido } from "@/lib/nombres";
import { toast } from "sonner";
import { supabaseNavegador } from "@/lib/supabase/client";
import { Area, Boton, Campo, Entrada, Lista } from "./Campos";
import SubidaMedios from "./SubidaMedios";
import SelectorFotos from "./SelectorFotos";
import ListaConCrear from "./ListaConCrear";
import { ligarFotos } from "@/lib/admin-cliente";
import { Images } from "lucide-react";
import { ETIQUETA_TIPO, type Cancion, type Lugar, type Momento, type TipoMomento } from "@/lib/types";

const PESTANAS = ["Momento", "Fotos", "Canción", "Lugar", "Carta"] as const;
type Pestana = (typeof PESTANAS)[number];

export default function Panel({
  momentos,
  lugares,
  canciones,
  nombreA,
  nombreB,
  correo,
}: {
  momentos: Momento[];
  lugares: Lugar[];
  canciones: Cancion[];
  nombreA: string;
  nombreB: string;
  correo: string;
}) {
  const [pestana, setPestana] = useState<Pestana>("Momento");
  const router = useRouter();

  async function salir() {
    const sb = supabaseNavegador();
    await sb?.auth.signOut();
    router.refresh();
  }

  return (
    <div className="pb-16">
      <header className="px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-6">
        <div className="flex items-center justify-between gap-3">
          <p className="capitular text-rosa-profundo">panel privado</p>
          <VerLaApp />
        </div>
        <h1 className="titulo mt-2.5 text-[2.3rem] leading-tight text-tinta">Añadir</h1>
        <p className="mt-2 text-xs text-tinta-suave">
          {correo} ·{" "}
          <button type="button" onClick={salir} className="underline">
            salir
          </button>
        </p>
      </header>

      <div className="mb-6 flex gap-2 overflow-x-auto px-6 pb-1">
        {PESTANAS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPestana(p)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              pestana === p
                ? "bg-rosa text-white"
                : "border border-borde bg-marfil text-tinta-suave"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="space-y-2.5 px-6 pb-5">
        <Link
          href="/admin/editar"
          className="flex items-center gap-3 rounded-2xl border border-borde bg-marfil px-4 py-3.5 transition-colors active:bg-arena"
        >
          <SlidersHorizontal size={18} className="shrink-0 text-rosa-profundo" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-tinta">Editar lo subido</span>
            <span className="block text-xs text-tinta-suave">
              Cambiar pies, fechas y lugares, o borrar
            </span>
          </span>
        </Link>

        <Link
          href="/admin/masiva"
          className="flex items-center gap-3 rounded-2xl border border-rosa/40 bg-rosa-suave/50 px-4 py-3.5 transition-colors active:bg-rosa-suave"
        >
          <Layers size={18} className="shrink-0 text-rosa-profundo" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-tinta">Carga masiva</span>
            <span className="block text-xs text-tinta-suave">
              Cientos de fotos de una vez, comprimidas solas
            </span>
          </span>
        </Link>
      </div>

      <div className="px-6">
        {pestana === "Momento" && (
          <FormMomento lugares={lugares} canciones={canciones} momentos={momentos} />
        )}
        {pestana === "Fotos" && <SubidaMedios momentos={momentos} lugares={lugares} />}
        {pestana === "Canción" && <FormCancion nombreA={nombreA} nombreB={nombreB} />}
        {pestana === "Lugar" && <FormLugar lugares={lugares} />}
        {pestana === "Carta" && <FormCarta nombreA={nombreA} nombreB={nombreB} />}
      </div>
    </div>
  );
}

function useGuardar() {
  const [cargando, setCargando] = useState(false);
  const router = useRouter();

  async function guardar(tabla: string, fila: Record<string, unknown>, exito: string) {
    const sb = supabaseNavegador();
    if (!sb) {
      toast.error("Falta configurar Supabase");
      return false;
    }
    setCargando(true);
    const { data, error } = await sb.from(tabla).insert(fila).select("id").single();
    setCargando(false);

    if (error) {
      toast.error(error.message);
      return null;
    }
    toast.success(exito);
    router.refresh();
    return (data?.id as string) ?? null;
  }

  return { cargando, guardar };
}

const MOMENTO_VACIO = {
  fecha: "",
  titulo: "",
  relato: "",
  tipo: "momento" as TipoMomento,
  place_id: "",
  song_id: "",
  destacado: false,
};

function FormMomento({
  lugares,
  canciones,
  momentos,
}: {
  lugares: Lugar[];
  canciones: Cancion[];
  momentos: Momento[];
}) {
  const { cargando, guardar } = useGuardar();
  const [f, setF] = useState(MOMENTO_VACIO);
  const [fotos, setFotos] = useState<string[]>([]);
  const repetido = buscarRepetido(
    f.titulo,
    momentos.map((m) => ({ id: m.id, etiqueta: m.titulo })),
  );
  const [eligiendo, setEligiendo] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await guardar(
          "moments",
          {
            fecha: f.fecha,
            titulo: f.titulo,
            relato: f.relato || null,
            tipo: f.tipo,
            place_id: f.place_id || null,
            song_id: f.song_id || null,
            destacado: f.destacado,
          },
          "Momento guardado",
        );
        if (!ok) return;
        if (fotos.length > 0) await ligarFotos(ok, fotos);
        setF(MOMENTO_VACIO);
        setFotos([]);
      }}
    >
      <SelectorFotos
        momentId={null}
        titulo={f.titulo || "el momento nuevo"}
        abierto={eligiendo}
        yaElegidas={fotos}
        alConfirmar={(ids) => setFotos(ids)}
        alCerrar={() => setEligiendo(false)}
      />
      <Campo etiqueta="Fecha">
        <Entrada
          type="date"
          required
          value={f.fecha}
          onChange={(e) => setF({ ...f, fecha: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Título">
        <Entrada
          required
          placeholder="La noche que perdimos el último bus"
          value={f.titulo}
          onChange={(e) => setF({ ...f, titulo: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Relato">
        <Area
          placeholder="Tres o cuatro frases de lo que pasó."
          value={f.relato}
          onChange={(e) => setF({ ...f, relato: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Tipo">
        <Lista value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value as TipoMomento })}>
          {Object.entries(ETIQUETA_TIPO).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </Lista>
      </Campo>

      <ListaConCrear
        tipo="lugar"
        etiqueta="Lugar (opcional)"
        vacio={lugares.length === 0 ? "— todavía no hay lugares —" : "— ninguno —"}
        opciones={lugares.map((l) => ({ id: l.id, etiqueta: l.nombre }))}
        valor={f.place_id}
        alCambiar={(id) => setF({ ...f, place_id: id })}
      />

      <ListaConCrear
        tipo="cancion"
        etiqueta="Canción (opcional)"
        vacio={canciones.length === 0 ? "— todavía no hay canciones —" : "— ninguna —"}
        opciones={canciones.map((c) => ({ id: c.id, etiqueta: `${c.titulo} — ${c.artista}` }))}
        valor={f.song_id}
        alCambiar={(id) => setF({ ...f, song_id: id })}
      />

      <button
        type="button"
        onClick={() => setEligiendo(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-borde bg-marfil py-3 text-sm text-tinta active:bg-arena"
      >
        <Images size={16} className="text-rosa-profundo" aria-hidden />
        {fotos.length === 0
          ? "Elegir fotos de las que ya subiste"
          : `${fotos.length} foto${fotos.length === 1 ? "" : "s"} elegida${fotos.length === 1 ? "" : "s"} · cambiar`}
      </button>

      <label className="flex items-center gap-2.5 text-sm text-tinta">
        <input
          type="checkbox"
          checked={f.destacado}
          onChange={(e) => setF({ ...f, destacado: e.target.checked })}
          className="size-4 accent-[var(--rosa)]"
        />
        Destacado
      </label>

      {repetido && (
        <p className="rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 text-sm text-tinta">
          Ya existe «{repetido.etiqueta}». Elígelo donde haga falta en vez de crear otro igual:
          si no, acabas con el mismo momento dos veces.
        </p>
      )}

      <Boton cargando={cargando} disabled={Boolean(repetido)}>
        Guardar momento
      </Boton>
    </form>
  );
}

const CANCION_VACIA = {
  titulo: "",
  artista: "",
  spotify: "",
  dedicada_por: "ambos",
  motivo: "",
  fecha: "",
};

function FormCancion({ nombreA, nombreB }: { nombreA: string; nombreB: string }) {
  const { cargando, guardar } = useGuardar();
  const [f, setF] = useState(CANCION_VACIA);

  /** Acepta la URL entera de Spotify o solo el id. */
  function idSpotify(valor: string) {
    const limpio = valor.trim();
    if (!limpio) return null;
    const m = limpio.match(/track\/([a-zA-Z0-9]+)/);
    return m ? m[1] : limpio;
  }

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await guardar(
          "songs",
          {
            titulo: f.titulo,
            artista: f.artista,
            spotify_id: idSpotify(f.spotify),
            dedicada_por: f.dedicada_por,
            motivo: f.motivo || null,
            fecha: f.fecha || null,
          },
          "Canción guardada",
        );
        if (ok) setF(CANCION_VACIA);
      }}
    >
      <Campo etiqueta="Título">
        <Entrada required value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
      </Campo>

      <Campo etiqueta="Artista">
        <Entrada required value={f.artista} onChange={(e) => setF({ ...f, artista: e.target.value })} />
      </Campo>

      <Campo etiqueta="Enlace de Spotify">
        <Entrada
          placeholder="https://open.spotify.com/track/..."
          value={f.spotify}
          onChange={(e) => setF({ ...f, spotify: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Quién la dedicó">
        <Lista
          value={f.dedicada_por}
          onChange={(e) => setF({ ...f, dedicada_por: e.target.value })}
        >
          <option value="ambos">De los dos</option>
          <option value="a">{nombreA} → {nombreB}</option>
          <option value="b">{nombreB} → {nombreA}</option>
        </Lista>
      </Campo>

      <Campo etiqueta="Por qué">
        <Area
          placeholder="El momento exacto en que se la mandó."
          value={f.motivo}
          onChange={(e) => setF({ ...f, motivo: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Fecha (opcional)">
        <Entrada type="date" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} />
      </Campo>

      <Boton cargando={cargando}>Guardar canción</Boton>
    </form>
  );
}

const LUGAR_VACIO = {
  nombre: "",
  ciudad: "",
  pais: "",
  coords: "",
  visitado: true,
  fecha: "",
  nota: "",
};

function FormLugar({ lugares }: { lugares: Lugar[] }) {
  const { cargando, guardar } = useGuardar();
  const [f, setF] = useState(LUGAR_VACIO);
  const repetido = buscarRepetido(
    f.nombre,
    lugares.map((l) => ({ id: l.id, etiqueta: l.nombre })),
  );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const partes = f.coords.split(",").map((p) => Number(p.trim()));
        if (partes.length !== 2 || partes.some(Number.isNaN)) {
          return toast.error("Coordenadas no válidas. Formato: -12.1211, -77.0297");
        }
        const ok = await guardar(
          "places",
          {
            nombre: f.nombre,
            ciudad: f.ciudad || null,
            pais: f.pais || null,
            lat: partes[0],
            lng: partes[1],
            visitado: f.visitado,
            fecha: f.fecha || null,
            nota: f.nota || null,
          },
          "Lugar guardado",
        );
        if (ok) setF(LUGAR_VACIO);
      }}
    >
      <BuscadorLugar
        lat={f.coords ? Number(f.coords.split(",")[0]) : null}
        lng={f.coords ? Number(f.coords.split(",")[1]) : null}
        alElegir={(h) =>
          setF((v) => ({
            ...v,
            nombre: v.nombre || h.nombre,
            ciudad: v.ciudad || (h.ciudad ?? ""),
            pais: v.pais || (h.pais ?? ""),
            coords: `${h.lat.toFixed(6)}, ${h.lng.toFixed(6)}`,
          }))
        }
      />

      <Campo etiqueta="Nombre del sitio">
        <Entrada required value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
      </Campo>

      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Ciudad">
          <Entrada value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })} />
        </Campo>
        <Campo etiqueta="País">
          <Entrada value={f.pais} onChange={(e) => setF({ ...f, pais: e.target.value })} />
        </Campo>
      </div>

      <Campo etiqueta="Coordenadas (clic derecho en Google Maps)">
        <Entrada
          required
          placeholder="-12.1211, -77.0297"
          value={f.coords}
          onChange={(e) => setF({ ...f, coords: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Fecha (opcional)">
        <Entrada type="date" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} />
      </Campo>

      <Campo etiqueta="Nota">
        <Area value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} />
      </Campo>

      <label className="flex items-center gap-2.5 text-sm text-tinta">
        <input
          type="checkbox"
          checked={f.visitado}
          onChange={(e) => setF({ ...f, visitado: e.target.checked })}
          className="size-4 accent-[var(--rosa)]"
        />
        Ya hemos estado aquí
      </label>

      {repetido && (
        <p className="rounded-xl border border-oro/40 bg-oro/10 px-4 py-3 text-sm text-tinta">
          Ya existe «{repetido.etiqueta}». Elígelo donde haga falta en vez de crear otro igual:
          si no, acabas con el mismo sitio en el mapa dos veces.
        </p>
      )}

      <Boton cargando={cargando} disabled={Boolean(repetido)}>
        Guardar lugar
      </Boton>
    </form>
  );
}

function FormCarta({ nombreA, nombreB }: { nombreA: string; nombreB: string }) {
  const { cargando, guardar } = useGuardar();
  const vacia = { de: nombreA, titulo: "", cuerpo: "", abrir_el: "" };
  const [f, setF] = useState(vacia);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await guardar(
          "letters",
          { de: f.de, titulo: f.titulo, cuerpo: f.cuerpo, abrir_el: f.abrir_el },
          "Carta guardada",
        );
        if (ok) setF(vacia);
      }}
    >
      <Campo etiqueta="De">
        <Lista value={f.de} onChange={(e) => setF({ ...f, de: e.target.value })}>
          <option value={nombreA}>{nombreA}</option>
          <option value={nombreB}>{nombreB}</option>
        </Lista>
      </Campo>

      <Campo etiqueta="Título">
        <Entrada
          required
          placeholder="Para cuando lleguemos a los dos años"
          value={f.titulo}
          onChange={(e) => setF({ ...f, titulo: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Carta">
        <Area
          required
          className="min-h-56"
          value={f.cuerpo}
          onChange={(e) => setF({ ...f, cuerpo: e.target.value })}
        />
      </Campo>

      <Campo etiqueta="Se abre el">
        <Entrada
          type="date"
          required
          value={f.abrir_el}
          onChange={(e) => setF({ ...f, abrir_el: e.target.value })}
        />
      </Campo>

      <Boton cargando={cargando}>Guardar carta</Boton>
    </form>
  );
}
