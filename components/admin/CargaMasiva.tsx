"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { ArrowLeft, UploadCloud, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";
import { supabaseNavegador } from "@/lib/supabase/client";
import { vibrar } from "@/lib/haptica";
import { leerExif } from "@/lib/exif";
import { lugarMasCercano } from "@/lib/geo";
import { insertarMedios } from "@/lib/medios-cliente";
import { Campo, Lista } from "./Campos";
import ListaConCrear from "./ListaConCrear";
import Celebracion from "../Celebracion";
import VerLaApp from "./VerLaApp";
import type { Lugar, Momento } from "@/lib/types";

const SIMULTANEAS = 4;
const LADO_MAXIMO = 2400;
const CALIDAD = 0.82;

type Estado = "espera" | "subiendo" | "hecho" | "error";
type Item = {
  id: string;
  archivo: File;
  estado: Estado;
  progreso: number;
  error?: string;
  bytesFinales?: number;
};

/** Reduce la foto en el propio navegador: menos espacio y subida mucho más rápida. */
async function comprimir(archivo: File): Promise<File> {
  if (!archivo.type.startsWith("image/")) return archivo;
  try {
    const bitmap = await createImageBitmap(archivo);
    const mayor = Math.max(bitmap.width, bitmap.height);
    const escala = Math.min(1, LADO_MAXIMO / mayor);
    if (escala === 1 && archivo.size < 1_200_000) {
      bitmap.close();
      return archivo;
    }
    const ancho = Math.round(bitmap.width * escala);
    const alto = Math.round(bitmap.height * escala);
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = alto;
    const ctx = lienzo.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return archivo;
    }
    ctx.drawImage(bitmap, 0, 0, ancho, alto);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => lienzo.toBlob(r, "image/jpeg", CALIDAD));
    if (!blob || blob.size >= archivo.size) return archivo;
    return new File([blob], archivo.name.replace(/\.[^.]+$/, "") + ".jpg", {
      type: "image/jpeg",
      lastModified: archivo.lastModified,
    });
  } catch {
    return archivo;
  }
}

async function medidas(archivo: File) {
  if (!archivo.type.startsWith("image/")) return { ancho: null, alto: null };
  try {
    const bitmap = await createImageBitmap(archivo);
    const m = { ancho: bitmap.width, alto: bitmap.height };
    bitmap.close();
    return m;
  } catch {
    return { ancho: null, alto: null };
  }
}

function subirArchivo(url: string, archivo: File, alAvanzar: (p: number) => void) {
  return new Promise<void>((resolver, rechazar) => {
    const p = new XMLHttpRequest();
    p.open("PUT", url);
    p.setRequestHeader("Content-Type", archivo.type);
    p.upload.onprogress = (e) =>
      e.lengthComputable && alAvanzar(Math.round((e.loaded / e.total) * 100));
    p.onload = () =>
      p.status >= 200 && p.status < 300 ? resolver() : rechazar(new Error(`Error ${p.status}`));
    p.onerror = () => rechazar(new Error("Fallo de red"));
    p.send(archivo);
  });
}

function pesoBonito(b: number) {
  return b > 1_048_576 ? `${(b / 1_048_576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`;
}

export default function CargaMasiva({
  momentos,
  lugares,
}: {
  momentos: Momento[];
  lugares: Lugar[];
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [momentId, setMomentId] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [comprimirFotos, setComprimirFotos] = useState(true);
  const [fechaDelArchivo, setFechaDelArchivo] = useState(true);
  const [trabajando, setTrabajando] = useState(false);
  const [fiesta, setFiesta] = useState(false);
  const ubicadas = useRef(0);
  const cancelar = useRef(false);

  const resumen = useMemo(() => {
    const hechos = items.filter((i) => i.estado === "hecho").length;
    const fallos = items.filter((i) => i.estado === "error").length;
    const ahorro = items.reduce(
      (t, i) => t + (i.bytesFinales ? i.archivo.size - i.bytesFinales : 0),
      0,
    );
    return { hechos, fallos, total: items.length, ahorro };
  }, [items]);

  const actualizar = useCallback((id: string, cambios: Partial<Item>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...cambios } : i)));
  }, []);

  const alSoltar = useCallback((archivos: File[]) => {
    setItems((prev) => [
      ...prev,
      ...archivos.map((archivo) => ({
        id: `${archivo.name}-${archivo.size}-${archivo.lastModified}-${Math.random()
          .toString(36)
          .slice(2, 7)}`,
        archivo,
        estado: "espera" as Estado,
        progreso: 0,
      })),
    ]);
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: alSoltar,
    accept: { "image/*": [], "video/*": [] },
    noClick: true,
  });

  async function procesarUno(item: Item) {
    const sb = supabaseNavegador();
    if (!sb) throw new Error("Falta configurar Supabase");

    actualizar(item.id, { estado: "subiendo", progreso: 0, error: undefined });

    // El EXIF se lee primero: al comprimir en el canvas se pierde entero.
    const exif = await leerExif(item.archivo);
    const archivo = comprimirFotos ? await comprimir(item.archivo) : item.archivo;

    const r = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: archivo.name, contentType: archivo.type }),
    });
    const datos = await r.json();
    if (!r.ok) throw new Error(datos.error ?? "No se pudo firmar la subida");

    await subirArchivo(datos.url, archivo, (p) => actualizar(item.id, { progreso: p }));

    const { ancho, alto } = await medidas(archivo);
    // La fecha del EXIF es la de verdad; la del archivo solo si no hay EXIF.
    const fecha =
      exif.fecha ??
      (fechaDelArchivo ? new Date(item.archivo.lastModified).toISOString().slice(0, 10) : null);

    const cerca =
      !placeId && exif.lat !== null && exif.lng !== null
        ? lugarMasCercano(exif.lat, exif.lng, lugares)
        : null;

    const { error, sinUbicacion } = await insertarMedios(sb, [
      {
        url: datos.urlPublica,
        clave: datos.clave,
        tipo: archivo.type.startsWith("video/") ? "video" : "foto",
        ancho,
        alto,
        fecha,
        moment_id: momentId || null,
        place_id: placeId || cerca?.id || null,
        lat: exif.lat,
        lng: exif.lng,
      },
    ]);
    if (error) throw new Error(error);
    if (sinUbicacion) {
      toast.message("Falta ejecutar migracion-ubicacion.sql en Supabase", {
        description: "Las fotos se guardan, pero sin su ubicación.",
      });
    }
    if (exif.lat !== null) ubicadas.current += 1;

    actualizar(item.id, { estado: "hecho", progreso: 100, bytesFinales: archivo.size });
  }

  async function arrancar(soloFallidos = false) {
    const cola = items.filter((i) =>
      soloFallidos ? i.estado === "error" : i.estado === "espera" || i.estado === "error",
    );
    if (cola.length === 0) return;

    setTrabajando(true);
    cancelar.current = false;
    ubicadas.current = 0;
    let siguiente = 0;

    await Promise.all(
      Array.from({ length: Math.min(SIMULTANEAS, cola.length) }, async () => {
        while (siguiente < cola.length && !cancelar.current) {
          const item = cola[siguiente++];
          try {
            await procesarUno(item);
          } catch (e) {
            actualizar(item.id, {
              estado: "error",
              error: e instanceof Error ? e.message : "Error desconocido",
            });
          }
        }
      }),
    );

    setTrabajando(false);
    vibrar("exito");
    setFiesta(true);
    if (ubicadas.current > 0) {
      toast.success(
        `${ubicadas.current} ${ubicadas.current === 1 ? "foto traía" : "fotos traían"} ubicación`,
        { description: "Puedes agruparlas en lugares desde Editar." },
      );
    }
    const fallos = cola.length - cola.filter((c) => c.estado !== "error").length;
    toast.success(`Subida terminada${fallos ? ` · ${fallos} con error` : ""}`);
  }

  const pendientes = items.filter((i) => i.estado === "espera").length;
  const porcentaje = items.length
    ? Math.round(
        items.reduce((t, i) => t + (i.estado === "hecho" ? 100 : i.progreso), 0) / items.length,
      )
    : 0;

  return (
    <div className="pb-16">
      <Celebracion
        nombre="estrella"
        tamano="medio"
        visible={fiesta}
        alTerminar={() => setFiesta(false)}
      />

      <header className="px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm text-tinta-suave active:text-tinta"
          >
            <ArrowLeft size={15} aria-hidden />
            Panel
          </Link>
          <VerLaApp />
        </div>
        <p className="capitular mt-6 text-rosa-profundo">subida en lote</p>
        <h1 className="titulo mt-2 text-[2.3rem] leading-tight text-tinta">Carga masiva</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-tinta-suave">
          Suelta aquí cientos de fotos de una vez. Se comprimen solas y suben de cuatro en cuatro.
        </p>
      </header>

      <div className="space-y-4 px-6">
        <ListaConCrear
          tipo="momento"
          etiqueta="Asignar todas a un momento (opcional)"
          vacio={momentos.length === 0 ? "— todavía no hay momentos —" : "— ninguno —"}
          opciones={momentos.map((m) => ({ id: m.id, etiqueta: `${m.fecha} · ${m.titulo}` }))}
          valor={momentId}
          alCambiar={setMomentId}
        />

        <ListaConCrear
          tipo="lugar"
          etiqueta="Asignar todas a un lugar (opcional)"
          vacio={lugares.length === 0 ? "— todavía no hay lugares —" : "— ninguno —"}
          opciones={lugares.map((l) => ({ id: l.id, etiqueta: l.nombre }))}
          valor={placeId}
          alCambiar={setPlaceId}
        />

        <label className="flex items-start gap-3 rounded-xl border border-borde bg-marfil px-4 py-3">
          <input
            type="checkbox"
            checked={comprimirFotos}
            onChange={(e) => setComprimirFotos(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[var(--rosa)]"
          />
          <span className="text-sm text-tinta">
            Comprimir fotos antes de subir
            <span className="mt-0.5 block text-xs text-tinta-suave">
              Máximo {LADO_MAXIMO} px de lado. Ocupan 5-10 veces menos y no se nota en pantalla.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-borde bg-marfil px-4 py-3">
          <input
            type="checkbox"
            checked={fechaDelArchivo}
            onChange={(e) => setFechaDelArchivo(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[var(--rosa)]"
          />
          <span className="text-sm text-tinta">
            Usar la fecha de cada archivo
            <span className="mt-0.5 block text-xs text-tinta-suave">
              Así la galería las agrupa por mes sola, sin escribir nada.
            </span>
          </span>
        </label>

        <div
          {...getRootProps()}
          onClick={open}
          className={`grid cursor-pointer place-items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
            isDragActive ? "border-rosa bg-rosa-suave/40" : "border-borde bg-arena/40"
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud size={28} className="text-rosa-profundo" aria-hidden />
          <p className="text-sm font-medium text-tinta">Suelta aquí todas las fotos</p>
          <p className="text-xs text-tinta-suave">o toca para elegirlas · sin límite de cantidad</p>
        </div>

        {items.length > 0 && (
          <>
            <div className="tarjeta p-4">
              <div className="flex items-baseline justify-between">
                <span className="titulo text-2xl text-tinta">
                  {resumen.hechos}
                  <span className="text-base text-tinta-suave"> / {resumen.total}</span>
                </span>
                <span className="text-xs text-tinta-suave">{porcentaje}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-arena">
                <div
                  className="h-full rounded-full bg-rosa transition-all"
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-tinta-suave">
                {pendientes > 0 && <span>{pendientes} en espera</span>}
                {resumen.fallos > 0 && (
                  <span className="text-red-500">{resumen.fallos} con error</span>
                )}
                {resumen.ahorro > 0 && <span>{pesoBonito(resumen.ahorro)} ahorrados</span>}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => arrancar(false)}
                disabled={trabajando || pendientes + resumen.fallos === 0}
                className="flex-1 rounded-full bg-rosa py-3 text-sm font-medium text-white disabled:opacity-50"
              >
                {trabajando ? "Subiendo…" : `Subir ${pendientes + resumen.fallos} archivos`}
              </button>
              {trabajando && (
                <button
                  type="button"
                  onClick={() => {
                    cancelar.current = true;
                  }}
                  className="rounded-full border border-borde bg-marfil px-5 text-sm font-medium text-tinta"
                >
                  Parar
                </button>
              )}
              {!trabajando && resumen.fallos > 0 && (
                <button
                  type="button"
                  onClick={() => arrancar(true)}
                  aria-label="Reintentar los fallidos"
                  className="grid size-12 place-items-center rounded-full border border-borde bg-marfil text-tinta-suave"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>

            {/* Terminada la tanda, vaciar para empezar otra sin recargar */}
            {!trabajando && resumen.hechos > 0 && pendientes === 0 && (
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setMomentId("");
                  setPlaceId("");
                  ubicadas.current = 0;
                }}
                className="w-full rounded-full border border-borde bg-marfil py-3 text-sm text-tinta-suave active:bg-arena"
              >
                Empezar otra tanda
              </button>
            )}

            <ul className="max-h-80 space-y-1.5 overflow-y-auto">
              {items.map((i) => (
                <li
                  key={i.id}
                  className="flex items-center gap-3 rounded-lg border border-borde bg-marfil px-3 py-2"
                >
                  <span className="shrink-0">
                    {i.estado === "hecho" ? (
                      <CheckCircle2 size={14} className="text-green-600" />
                    ) : i.estado === "error" ? (
                      <AlertCircle size={14} className="text-red-500" />
                    ) : (
                      <span className="block size-3.5 rounded-full border-2 border-borde" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-tinta">{i.archivo.name}</span>
                    {i.error && (
                      <span className="block truncate text-[11px] text-red-500">{i.error}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-tinta-suave">
                    {i.estado === "subiendo" ? `${i.progreso}%` : pesoBonito(i.archivo.size)}
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setItems([])}
              disabled={trabajando}
              className="w-full py-2 text-xs text-tinta-suave underline disabled:opacity-40"
            >
              Vaciar la lista
            </button>
          </>
        )}
      </div>
    </div>
  );
}
