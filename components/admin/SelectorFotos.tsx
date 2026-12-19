"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Circle } from "lucide-react";
import Foto from "../Foto";
import Hoja from "./Hoja";
import { Boton } from "./Campos";
import { supabaseNavegador } from "@/lib/supabase/client";
import { actualizarVarias } from "@/lib/admin-cliente";
import { vibrar } from "@/lib/haptica";
import { fechaCorta } from "@/lib/fechas";

type Ligera = {
  id: string;
  url: string;
  thumb_url: string | null;
  fecha: string | null;
  tipo: string;
  moment_id: string | null;
};

/**
 * Elige, de entre todo lo que ya está subido, qué fotos pertenecen a un
 * momento. Hasta ahora solo se podía al revés: decidirlo al subirlas.
 */
export default function SelectorFotos({
  momentId,
  titulo,
  abierto,
  alCerrar,
}: {
  momentId: string | null;
  titulo: string;
  abierto: boolean;
  alCerrar: () => void;
}) {
  const router = useRouter();
  const [medios, setMedios] = useState<Ligera[] | null>(null);
  const [elegidas, setElegidas] = useState<Set<string>>(new Set());
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    const sb = supabaseNavegador();
    if (!sb) {
      toast.error("Falta configurar Supabase");
      return;
    }
    const { data, error } = await sb
      .from("media")
      .select("id,url,thumb_url,fecha,tipo,moment_id")
      .order("fecha", { ascending: false, nullsFirst: false })
      .limit(500);

    if (error) {
      toast.error(error.message);
      return;
    }
    const lista = (data ?? []) as Ligera[];
    setMedios(lista);
    setElegidas(new Set(lista.filter((m) => m.moment_id === momentId).map((m) => m.id)));
  }, [momentId]);

  useEffect(() => {
    if (abierto && momentId) void cargar();
    if (!abierto) setMedios(null);
  }, [abierto, momentId, cargar]);

  async function guardar() {
    if (!momentId || !medios) return;
    const antes = new Set(medios.filter((m) => m.moment_id === momentId).map((m) => m.id));
    const sumadas = [...elegidas].filter((id) => !antes.has(id));
    const quitadas = [...antes].filter((id) => !elegidas.has(id));

    if (sumadas.length === 0 && quitadas.length === 0) return alCerrar();

    setGuardando(true);
    let bien = true;
    if (sumadas.length > 0) bien = await actualizarVarias("media", sumadas, { moment_id: momentId });
    if (bien && quitadas.length > 0)
      bien = await actualizarVarias("media", quitadas, { moment_id: null });
    setGuardando(false);
    if (!bien) return;

    const partes = [
      sumadas.length > 0 && `${sumadas.length} añadida${sumadas.length === 1 ? "" : "s"}`,
      quitadas.length > 0 && `${quitadas.length} quitada${quitadas.length === 1 ? "" : "s"}`,
    ].filter(Boolean);
    toast.success(partes.join(" y "));
    vibrar("exito");
    alCerrar();
    router.refresh();
  }

  return (
    <Hoja abierta={abierto} titulo={`Fotos de "${titulo}"`} alCerrar={alCerrar}>
      {medios === null ? (
        <p className="py-10 text-center text-sm text-tinta-suave">Buscando lo que hay subido…</p>
      ) : medios.length === 0 ? (
        <p className="py-10 text-center text-sm text-tinta-suave">
          Todavía no hay nada subido que puedas meter aquí.
        </p>
      ) : (
        <div className="pb-4">
          <p className="mb-3 text-xs text-tinta-suave">
            {elegidas.size === 0
              ? "Toca las que pasaron ese día."
              : `${elegidas.size} elegida${elegidas.size === 1 ? "" : "s"}.`}
          </p>

          <ul className="grid grid-cols-3 gap-1.5">
            {medios.map((m) => {
              const puesta = elegidas.has(m.id);
              const deOtro = Boolean(m.moment_id) && m.moment_id !== momentId;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      vibrar("toque");
                      setElegidas((prev) => {
                        const s = new Set(prev);
                        if (s.has(m.id)) s.delete(m.id);
                        else s.add(m.id);
                        return s;
                      });
                    }}
                    className="relative block aspect-square w-full overflow-hidden rounded-lg"
                  >
                    <Foto
                      src={m.thumb_url ?? m.url}
                      alt=""
                      fill
                      sizes="33vw"
                      claseContenedor="absolute inset-0"
                      className="object-cover"
                    />

                    {deOtro && !puesta && (
                      <span className="absolute inset-x-0 bottom-0 bg-tinta/70 py-0.5 text-center text-[9px] text-white">
                        en otro
                      </span>
                    )}
                    {m.fecha && !deOtro && (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-tinta/70 to-transparent pb-0.5 pt-3 text-center text-[9px] text-white">
                        {fechaCorta(m.fecha)}
                      </span>
                    )}

                    <span
                      className={`absolute inset-0 grid place-items-center transition-colors ${
                        puesta ? "bg-rosa/35" : "bg-transparent"
                      }`}
                    >
                      {puesta ? (
                        <CheckCircle2 size={22} className="text-white drop-shadow" />
                      ) : (
                        <Circle size={20} className="text-white/70 drop-shadow" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="sticky bottom-0 -mx-5 mt-4 bg-crema px-5 pb-2 pt-3">
            <Boton cargando={guardando} onClick={guardar}>
              Guardar las fotos del momento
            </Boton>
          </div>
        </div>
      )}
    </Hoja>
  );
}
