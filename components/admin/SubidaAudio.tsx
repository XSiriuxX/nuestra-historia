"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Music4, Trash2, UploadCloud } from "lucide-react";
import { Etiqueta } from "./Campos";

/** Sube el archivo de una canción a R2 y devuelve dónde quedó. */
export default function SubidaAudio({
  url,
  alCambiar,
}: {
  url: string | null;
  alCambiar: (datos: { audio_url: string | null; audio_clave: string | null }) => void;
}) {
  const entrada = useRef<HTMLInputElement>(null);
  const [progreso, setProgreso] = useState<number | null>(null);

  async function subir(archivo: File) {
    setProgreso(0);
    try {
      const r = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: archivo.name,
          contentType: archivo.type || "audio/mpeg",
        }),
      });
      const datos = await r.json();
      if (!r.ok) throw new Error(datos.error ?? "No se pudo firmar la subida");

      await new Promise<void>((bien, mal) => {
        const p = new XMLHttpRequest();
        p.open("PUT", datos.url);
        p.setRequestHeader("Content-Type", archivo.type || "audio/mpeg");
        p.upload.onprogress = (e) =>
          e.lengthComputable && setProgreso(Math.round((e.loaded / e.total) * 100));
        p.onload = () =>
          p.status >= 200 && p.status < 300 ? bien() : mal(new Error(`Error ${p.status}`));
        p.onerror = () => mal(new Error("Fallo de red"));
        p.send(archivo);
      });

      alCambiar({ audio_url: datos.urlPublica, audio_clave: datos.clave });
      toast.success("Audio subido. Acuérdate de guardar.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo subir");
    } finally {
      setProgreso(null);
    }
  }

  return (
    <div>
      <Etiqueta>Archivo de la canción</Etiqueta>

      {url ? (
        <div className="flex items-center gap-3 rounded-xl border border-borde bg-marfil px-3.5 py-2.5">
          <Music4 size={16} className="shrink-0 text-rosa-profundo" aria-hidden />
          <audio src={url} controls preload="none" className="h-8 min-w-0 flex-1" />
          <button
            type="button"
            aria-label="Quitar el audio"
            onClick={() => alCambiar({ audio_url: null, audio_clave: null })}
            className="shrink-0 text-red-400 active:scale-90"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={progreso !== null}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-borde bg-arena/40 py-5 text-sm text-tinta-suave active:bg-arena disabled:opacity-60"
        >
          <UploadCloud size={17} className="text-rosa-profundo" aria-hidden />
          {progreso === null ? "Subir el mp3" : `Subiendo… ${progreso}%`}
        </button>
      )}

      <input
        ref={entrada}
        type="file"
        accept="audio/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void subir(f);
          e.target.value = "";
        }}
      />

      <p className="mt-1.5 text-[11px] text-tinta-suave">
        Con el archivo subido suena entera y se puede quedar de fondo. Sin él solo hay los 30
        segundos que deja Spotify.
      </p>
    </div>
  );
}
