import Link from "next/link";
import { Images } from "lucide-react";
import Cabecera from "@/components/Cabecera";
import LineaTiempo from "@/components/LineaTiempo";
import Vacio from "@/components/Vacio";
import { getAjustes, getMedios, getMomentos } from "@/lib/datos";
import { calcularHitos } from "@/lib/fechas";
import type { Medio } from "@/lib/types";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";
export const metadata = { title: "Historia" };

export default async function Historia() {
  const [ajustes, momentos, medios] = await Promise.all([
    getAjustes(),
    getMomentos(),
    getMedios(),
  ]);

  const portadas: Record<string, Medio | undefined> = {};
  medios.forEach((m) => {
    if (m.moment_id && !portadas[m.moment_id]) portadas[m.moment_id] = m;
  });

  return (
    <Pagina>
      <>
        <Cabecera
          sobretitulo="línea de tiempo"
          titulo="Nuestra historia"
          descripcion="Del primer día hasta hoy, por orden."
        />

        <div className="px-6 pb-6">
          <Link
            href="/galeria"
            transitionTypes={["nav-adelante"]}
            className="flex items-center justify-center gap-2 rounded-full border border-borde bg-marfil py-3 text-sm font-medium text-tinta transition-colors active:bg-arena"
          >
            <Images size={16} className="text-rosa-profundo" aria-hidden />
            Ver todas las fotos
          </Link>
        </div>

        {momentos.length === 0 ? (
          <Vacio
            titulo="Todavía no hay momentos"
            texto="Añade el primero y la línea de tiempo empieza a llenarse sola."
          />
        ) : (
          <LineaTiempo
            momentos={momentos}
            portadas={portadas}
            hitos={calcularHitos(ajustes.fecha_inicio)}
          />
        )}
      </>
    </Pagina>
  );
}
