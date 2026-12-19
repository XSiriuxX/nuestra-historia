"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import EditorFotos from "./EditorFotos";
import EditorFichas from "./EditorFichas";
import VerLaApp from "./VerLaApp";
import type { Cancion, Carta, Lugar, Medio, Momento } from "@/lib/types";

const PESTANAS = ["Fotos", "Momentos", "Canciones", "Lugares", "Cartas"] as const;
type Pestana = (typeof PESTANAS)[number];

export default function Editor({
  medios,
  momentos,
  lugares,
  canciones,
  cartas,
}: {
  medios: Medio[];
  momentos: Momento[];
  lugares: Lugar[];
  canciones: Cancion[];
  cartas: Carta[];
}) {
  const [pestana, setPestana] = useState<Pestana>("Fotos");

  const cuantos: Record<Pestana, number> = {
    Fotos: medios.length,
    Momentos: momentos.length,
    Canciones: canciones.length,
    Lugares: lugares.length,
    Cartas: cartas.length,
  };

  return (
    <div>
      <header className="px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-tinta-suave active:opacity-70"
          >
            <ArrowLeft size={14} /> Añadir
          </Link>
          <VerLaApp />
        </div>
        <p className="capitular text-rosa-profundo">panel privado</p>
        <h1 className="titulo mt-2.5 text-[2.3rem] leading-tight text-tinta">Editar</h1>
        <p className="mt-2 text-xs text-tinta-suave">
          Toca cualquier cosa para cambiarla o borrarla.
        </p>
      </header>

      <div className="mb-5 flex gap-2 overflow-x-auto px-6 pb-1">
        {PESTANAS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPestana(p)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              pestana === p ? "bg-rosa text-white" : "border border-borde bg-marfil text-tinta-suave"
            }`}
          >
            {p}
            <span className={pestana === p ? "ml-1.5 opacity-80" : "ml-1.5 opacity-60"}>
              {cuantos[p]}
            </span>
          </button>
        ))}
      </div>

      <div className="px-6">
        {pestana === "Fotos" && (
          <EditorFotos medios={medios} momentos={momentos} lugares={lugares} />
        )}
        {pestana === "Momentos" && (
          <EditorFichas clase="momentos" fichas={momentos} lugares={lugares} canciones={canciones} />
        )}
        {pestana === "Canciones" && <EditorFichas clase="canciones" fichas={canciones} />}
        {pestana === "Lugares" && <EditorFichas clase="lugares" fichas={lugares} />}
        {pestana === "Cartas" && <EditorFichas clase="cartas" fichas={cartas} />}
      </div>
    </div>
  );
}
