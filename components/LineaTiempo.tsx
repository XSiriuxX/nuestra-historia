import Link from "next/link";
import Image from "next/image";
import Revelar from "./Revelar";
import { fechaBonita } from "@/lib/fechas";
import { ETIQUETA_TIPO, ICONO_TIPO, type Medio, type Momento } from "@/lib/types";
import type { Hito } from "@/lib/fechas";

type Entrada =
  | { clase: "momento"; fecha: Date; momento: Momento; portada: Medio | null }
  | { clase: "hito"; fecha: Date; hito: Hito };

export default function LineaTiempo({
  momentos,
  portadas,
  hitos,
}: {
  momentos: Momento[];
  portadas: Record<string, Medio | undefined>;
  hitos: Hito[];
}) {
  const entradas: Entrada[] = [
    ...momentos.map((m) => ({
      clase: "momento" as const,
      fecha: new Date(`${m.fecha}T12:00:00`),
      momento: m,
      portada: portadas[m.id] ?? null,
    })),
    ...hitos
      .filter((h) => h.pasado)
      .map((h) => ({ clase: "hito" as const, fecha: h.fecha, hito: h })),
  ].sort((a, b) => b.fecha.getTime() - a.fecha.getTime());

  return (
    <ol className="relative space-y-5 px-6">
      <span
        aria-hidden
        className="absolute left-[calc(1.5rem+9px)] top-2 bottom-2 w-px bg-gradient-to-b from-rosa-suave via-borde to-transparent"
        style={{ left: "9px" }}
      />
      {entradas.map((e, i) =>
        e.clase === "hito" ? (
          <li key={`h-${e.hito.dias}`} className="relative pl-10">
            <Revelar retraso={Math.min(i, 6) * 0.03}>
              <span
                aria-hidden
                className="absolute left-0 top-3 grid size-[19px] place-items-center rounded-full border border-oro/40 bg-crema text-[9px] text-oro"
              >
                ✦
              </span>
              <p className="capitular pt-2.5 text-oro">{e.hito.etiqueta}</p>
            </Revelar>
          </li>
        ) : (
          <li key={e.momento.id} className="relative pl-10">
            <Revelar retraso={Math.min(i, 6) * 0.04}>
              <span
                aria-hidden
                className="absolute left-0 top-6 grid size-[19px] place-items-center rounded-full border border-borde bg-marfil text-[10px] text-rosa-profundo"
              >
                {ICONO_TIPO[e.momento.tipo]}
              </span>
              <Link href={`/momento/${e.momento.id}`} className="tarjeta block overflow-hidden">
                {e.portada && (
                  <div className="relative aspect-[16/10] bg-arena">
                    <Image
                      src={e.portada.thumb_url ?? e.portada.url}
                      alt=""
                      fill
                      sizes="(max-width: 520px) 100vw, 480px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-5">
                  <p className="capitular mb-2 text-rosa-profundo">
                    {ETIQUETA_TIPO[e.momento.tipo]}
                  </p>
                  <h3 className="titulo text-[1.45rem] leading-tight text-tinta">
                    {e.momento.titulo}
                  </h3>
                  <p className="mt-1.5 text-xs text-tinta-suave">{fechaBonita(e.momento.fecha)}</p>
                  {e.momento.relato && (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-tinta-suave">
                      {e.momento.relato}
                    </p>
                  )}
                </div>
              </Link>
            </Revelar>
          </li>
        ),
      )}
    </ol>
  );
}
