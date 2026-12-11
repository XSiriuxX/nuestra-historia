import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAjustes, getFotoDelDia, getHoyHaceAnios, getLugares, getMedios, getMomentos } from "@/lib/datos";
import { diasJuntos, hitoDeHoy, proximoHito, diasHasta, fechaBonita, aniosDesde } from "@/lib/fechas";
import { PAREJA } from "@/lib/pareja";
import Contador from "@/components/Contador";
import Intro from "@/components/Intro";
import Secreto from "@/components/Secreto";
import Revelar from "@/components/Revelar";
import BotonAzar from "@/components/BotonAzar";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const [ajustes, fotoDia, hoyHace, momentos, medios, lugares] = await Promise.all([
    getAjustes(),
    getFotoDelDia(),
    getHoyHaceAnios(),
    getMomentos(),
    getMedios(),
    getLugares(),
  ]);

  const dias = diasJuntos(ajustes.fecha_inicio);
  const hoyEsHito = hitoDeHoy(ajustes.fecha_inicio);
  const siguiente = proximoHito(ajustes.fecha_inicio);
  const titulo = `${ajustes.nombre_a} & ${ajustes.nombre_b}`;
  const visitados = lugares.filter((l) => l.visitado).length;

  return (
    <>
      <Intro titulo={titulo} dias={dias} />

      <div className="px-6 pt-[max(3rem,calc(env(safe-area-inset-top)+2rem))]">
        <p className="capitular text-rosa-profundo">nuestra historia</p>
        <h1 className="titulo mt-3 text-[3.1rem] leading-[1.02] text-tinta">{titulo}</h1>
        <p className="mt-3 text-sm text-tinta-suave">
          Desde el {fechaBonita(ajustes.fecha_inicio)}
        </p>
      </div>

      <section className="mt-8 px-6">
        <div className="tarjeta px-6 py-9">
          <Secreto mensaje="Y los que nos quedan.">
            <Contador dias={dias} celebrar={Boolean(hoyEsHito)} />
          </Secreto>

          {hoyEsHito ? (
            <p className="mt-6 rounded-2xl bg-rosa-suave px-4 py-3 text-center text-sm font-medium text-rosa-profundo">
              Hoy es un día especial: {hoyEsHito.etiqueta}
            </p>
          ) : (
            siguiente && (
              <p className="mt-6 text-center text-sm text-tinta-suave">
                {siguiente.etiqueta} en{" "}
                <span className="font-medium text-tinta">
                  {diasHasta(siguiente.fecha).toLocaleString("es")} días
                </span>
              </p>
            )
          )}
        </div>
      </section>

      {hoyHace.length > 0 && (
        <section className="mt-10">
          <h2 className="capitular px-6 pb-3 text-tinta-suave">Hoy hace…</h2>
          <div className="space-y-3 px-6">
            {hoyHace.map((m, i) => (
              <Revelar key={m.id} retraso={i * 0.06}>
                <Link
                  href={`/momento/${m.id}`}
                  className="tarjeta flex items-center gap-4 p-4 transition-colors active:bg-arena"
                >
                  <span className="titulo shrink-0 text-3xl text-rosa">{aniosDesde(m.fecha)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase tracking-widest text-tinta-suave">
                      {aniosDesde(m.fecha) === 1 ? "año" : "años"}
                    </span>
                    <span className="mt-0.5 block truncate font-medium text-tinta">{m.titulo}</span>
                  </span>
                  <ArrowRight size={16} className="shrink-0 text-tinta-suave" aria-hidden />
                </Link>
              </Revelar>
            ))}
          </div>
        </section>
      )}

      {fotoDia && (
        <section className="mt-10 px-6">
          <h2 className="capitular pb-3 text-tinta-suave">La foto de hoy</h2>
          <Revelar>
            <Link href="/galeria" className="block">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-borde bg-arena">
                <Image
                  src={fotoDia.thumb_url ?? fotoDia.url}
                  alt={fotoDia.pie ?? ""}
                  fill
                  sizes="(max-width: 520px) 100vw, 480px"
                  className="object-cover"
                  priority
                />
                {fotoDia.pie && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 text-sm text-white">
                    {fotoDia.pie}
                  </span>
                )}
              </span>
            </Link>
          </Revelar>
        </section>
      )}

      <section className="mt-10 px-6">
        <div className="grid grid-cols-3 gap-3">
          {[
            { n: momentos.length, etiqueta: "momentos", href: "/historia" },
            { n: medios.length, etiqueta: "recuerdos", href: "/galeria" },
            { n: visitados, etiqueta: "lugares", href: "/mapa" },
          ].map((e) => (
            <Link key={e.etiqueta} href={e.href} className="tarjeta px-2 py-5 text-center">
              <span className="titulo block text-[1.9rem] leading-none text-tinta">{e.n}</span>
              <span className="mt-2 block text-[10px] uppercase tracking-[0.18em] text-tinta-suave">
                {e.etiqueta}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6 px-6">
        <BotonAzar ids={momentos.map((m) => m.id)} />
      </section>

      <footer className="mt-12 px-6 text-center">
        <p className="titulo text-base italic text-tinta-suave">{PAREJA.subtitulo}</p>
        <Link
          href="/admin"
          className="mt-4 inline-block text-[11px] uppercase tracking-[0.2em] text-tinta-suave/60"
        >
          añadir
        </Link>
      </footer>
    </>
  );
}
