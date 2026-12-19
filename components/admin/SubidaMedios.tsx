"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import { supabaseNavegador } from "@/lib/supabase/client";
import { leerExif } from "@/lib/exif";
import { lugarMasCercano } from "@/lib/geo";
import { insertarMedios } from "@/lib/medios-cliente";
import { Campo, Lista } from "./Campos";
import ListaConCrear from "./ListaConCrear";
import type { Momento, Lugar } from "@/lib/types";

type Estado = { nombre: string; progreso: number; error?: string };

/** Lee ancho y alto antes de subir: evita que la galería dé saltos. */
function medidas(archivo: File): Promise<{ ancho: number | null; alto: number | null }> {
  return new Promise((resolver) => {
    if (!archivo.type.startsWith("image/")) return resolver({ ancho: null, alto: null });
    const img = new window.Image();
    const url = URL.createObjectURL(archivo);
    img.onload = () => {
      resolver({ ancho: img.naturalWidth, alto: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolver({ ancho: null, alto: null });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

function subirConProgreso(url: string, archivo: File, alAvanzar: (p: number) => void) {
  return new Promise<void>((resolver, rechazar) => {
    const peticion = new XMLHttpRequest();
    peticion.open("PUT", url);
    peticion.setRequestHeader("Content-Type", archivo.type);
    peticion.upload.onprogress = (e) =>
      e.lengthComputable && alAvanzar(Math.round((e.loaded / e.total) * 100));
    peticion.onload = () =>
      peticion.status >= 200 && peticion.status < 300
        ? resolver()
        : rechazar(new Error(`Error ${peticion.status} al subir a R2`));
    peticion.onerror = () => rechazar(new Error("Fallo de red al subir a R2"));
    peticion.send(archivo);
  });
}

export default function SubidaMedios({
  momentos,
  lugares,
}: {
  momentos: Momento[];
  lugares: Lugar[];
}) {
  const [momentId, setMomentId] = useState("");
  const [placeId, setPlaceId] = useState("");
  const [fecha, setFecha] = useState("");
  const [estados, setEstados] = useState<Estado[]>([]);

  const alSoltar = useCallback(
    async (archivos: File[]) => {
      const sb = supabaseNavegador();
      if (!sb) return toast.error("Falta configurar Supabase");

      setEstados(archivos.map((a) => ({ nombre: a.name, progreso: 0 })));

      let bien = 0;
      let conUbicacion = 0;
      for (let i = 0; i < archivos.length; i++) {
        const archivo = archivos[i];
        try {
          // El EXIF se lee del archivo original, antes de tocarlo
          const exif = await leerExif(archivo);
          const r = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre: archivo.name, contentType: archivo.type }),
          });
          const datos = await r.json();
          if (!r.ok) throw new Error(datos.error ?? "No se pudo firmar la subida");

          await subirConProgreso(datos.url, archivo, (p) =>
            setEstados((prev) => prev.map((e, j) => (j === i ? { ...e, progreso: p } : e))),
          );

          const { ancho, alto } = await medidas(archivo);

          // Si la foto trae coordenadas y no elegiste lugar a mano,
          // se engancha sola al lugar guardado más cercano.
          const cerca =
            !placeId && exif.lat !== null && exif.lng !== null
              ? lugarMasCercano(exif.lat, exif.lng, lugares)
              : null;
          if (exif.lat !== null) conUbicacion += 1;

          const { error } = await insertarMedios(sb, [
            {
              url: datos.urlPublica,
              clave: datos.clave,
              tipo: archivo.type.startsWith("video/") ? "video" : "foto",
              ancho,
              alto,
              fecha: fecha || exif.fecha,
              moment_id: momentId || null,
              place_id: placeId || cerca?.id || null,
              lat: exif.lat,
              lng: exif.lng,
            },
          ]);
          if (error) throw new Error(error);

          bien += 1;
          setEstados((prev) => prev.map((e, j) => (j === i ? { ...e, progreso: 100 } : e)));
        } catch (err) {
          const mensaje = err instanceof Error ? err.message : "Error desconocido";
          setEstados((prev) => prev.map((e, j) => (j === i ? { ...e, error: mensaje } : e)));
        }
      }

      if (bien > 0) {
        toast.success(`${bien} ${bien === 1 ? "archivo subido" : "archivos subidos"}`);
        if (conUbicacion > 0) {
          toast.success(
            `${conUbicacion} ${conUbicacion === 1 ? "trae ubicación" : "traen ubicación"}`,
          );
        }
      }

      if (bien < archivos.length) {
        // Si algo falló se deja todo como está, para ver qué fue
        toast.error("Algunos archivos fallaron");
        return;
      }

      // Salió bien entero: el formulario se vacía para la siguiente tanda
      setEstados([]);
      setMomentId("");
      setPlaceId("");
      setFecha("");
    },
    [fecha, momentId, placeId, lugares],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: alSoltar,
    accept: { "image/*": [], "video/*": [] },
  });

  return (
    <div className="space-y-4">
      <ListaConCrear
        tipo="momento"
        etiqueta="Asignar a un momento (opcional)"
        vacio={momentos.length === 0 ? "— todavía no hay momentos —" : "— ninguno —"}
        opciones={momentos.map((m) => ({ id: m.id, etiqueta: `${m.fecha} · ${m.titulo}` }))}
        valor={momentId}
        alCambiar={setMomentId}
      />

      <ListaConCrear
        tipo="lugar"
        etiqueta="Asignar a un lugar (opcional)"
        vacio={lugares.length === 0 ? "— todavía no hay lugares —" : "— ninguno —"}
        opciones={lugares.map((l) => ({ id: l.id, etiqueta: l.nombre }))}
        valor={placeId}
        alCambiar={setPlaceId}
      />

      <Campo etiqueta="Fecha de las fotos (opcional)">
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="w-full rounded-xl border border-borde bg-marfil px-3.5 py-2.5 text-[15px] text-tinta outline-none focus:border-rosa"
        />
      </Campo>

      <div
        {...getRootProps()}
        className={`grid cursor-pointer place-items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
          isDragActive ? "border-rosa bg-rosa-suave/40" : "border-borde bg-arena/40"
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud size={26} className="text-rosa-profundo" aria-hidden />
        <p className="text-sm font-medium text-tinta">Arrastra fotos y vídeos aquí</p>
        <p className="text-xs text-tinta-suave">o toca para elegirlos</p>
      </div>

      {estados.length > 0 && (
        <ul className="space-y-2">
          {estados.map((e) => (
            <li key={e.nombre} className="rounded-xl border border-borde bg-marfil px-3 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-xs text-tinta">{e.nombre}</span>
                <span className="shrink-0 text-xs text-tinta-suave">
                  {e.error ? "error" : `${e.progreso}%`}
                </span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-arena">
                <div
                  className={`h-full rounded-full transition-all ${e.error ? "bg-red-400" : "bg-rosa"}`}
                  style={{ width: `${e.error ? 100 : e.progreso}%` }}
                />
              </div>
              {e.error && <p className="mt-1 text-[11px] text-red-500">{e.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
