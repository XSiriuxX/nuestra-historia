import Link from "@/components/Enlace";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  getAjustes,
  getConteos,
  getFotoDelDia,
  getHoyHaceAnios,
  getLugares,
  getMedios,
  getMomentos,
} from "@/lib/datos";
import {
  diasJuntos,
  hitoDeHoy,
  proximoHito,
  diasHasta,
  fechaBonita,
  aniosDesde,
} from "@/lib/fechas";
import { PAREJA } from "@/lib/pareja";
import type { Medio } from "@/lib/types";
import { kilometrosDeLaRuta } from "@/lib/geo";
import Contador from "@/components/Contador";
import Intro from "@/components/Intro";
import Portada from "@/components/Portada";
import Petalos from "@/components/Petalos";
import Cuentas, { type Cuenta } from "@/components/Cuentas";
import Secreto from "@/components/Secreto";
import Revelar from "@/components/Revelar";
import Baraja from "@/components/Baraja";
import Foto from "@/components/Foto";
import AjusteMovimiento from "@/components/AjusteMovimiento";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const [ajustes, fotoDia, hoyHace, momentos, medios, lugares, conteos] = await Promise.all([
    getAjustes(),
    getFotoDelDia(),
    getHoyHaceAnios(),
    getMomentos(),
    getMedios(),
    getLugares(),
    getConteos(),
  ]);

  // La primera foto de cada momento, para las tarjetas del montón
  const portadas: Record<string, Medio | undefined> = {};
  medios.forEach((m) => {
    if (m.moment_id && !portadas[m.moment_id]) portadas[m.moment_id] = m;
  });

  const dias = diasJuntos(ajustes.fecha_inicio);
  const hoyEsHito = hitoDeHoy(ajustes.fecha_inicio);
  const siguiente = proximoHito(ajustes.fecha_inicio);
  const titulo = `${ajustes.nombre_a} & ${ajustes.nombre_b}`;
  // El día de un hito la portada vuelve a la foto más antigua que haya
  const masAntigua = [...medios]
    .filter((m) => m.tipo !== "video" && m.fecha)
    .sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""))[0];
  const portada = hoyEsHito
    ? (masAntigua?.url ?? ajustes.foto_portada ?? fotoDia?.url ?? null)
    : (ajustes.foto_portada ?? fotoDia?.url ?? null);

  const km = kilometrosDeLaRuta(lugares);
  const cuentas: Cuenta[] = [
    {
      valor: dias,
      unidad: "amaneceres",
      nota: "Los que han salido desde que estamos juntos.",
    },
    {
      valor: Math.floor(dias / 29.53),
      unidad: "lunas llenas",
      nota: "Las que nos han pillado por el camino.",
    },
    ...(km > 0
      ? [
          {
            valor: km,
            unidad: "kilómetros",
            nota: "Lo que suman nuestros viajes, uno detrás de otro.",
          },
        ]
      : []),
    { valor: conteos.medios, unidad: "recuerdos guardados", nota: "Y los que faltan por subir." },
    ...(conteos.lugares > 0
      ? [
          {
            valor: conteos.lugares,
            unidad: "sitios nuestros",
            nota: "Los que ya tienen un recuerdo puesto.",
          },
        ]
      : []),
    ...(conteos.momentos > 0
      ? [
          {
            valor: conteos.momentos,
            unidad: "momentos contados",
            nota: "Los que nos hemos parado a escribir.",
          },
        ]
      : []),
  ];

  return (
    <Pagina>
      <>
        <Intro titulo={titulo} dias={dias} />

        {hoyEsHito && <Petalos />}

        <Portada src={portada} titulo={titulo} desde={fechaBonita(ajustes.fecha_inicio)} />

        {/* La tarjeta del contador monta sobre la portada */}
        <section className="relative z-10 -mt-10 px-6">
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
                    direccion="adelante"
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
              <Link href="/galeria" direccion="adelante" className="block">
                <span className="relative block">
                  <Foto
                    src={fotoDia.thumb_url ?? fotoDia.url}
                    alt={fotoDia.pie ?? ""}
                    fill
                    sizes="(max-width: 520px) 100vw, 480px"
                    className="object-cover"
                    claseContenedor="aspect-[4/5] w-full rounded-[1.75rem] border border-borde"
                  />
                  {fotoDia.pie && (
                    <span className="absolute inset-x-0 bottom-0 rounded-b-[1.75rem] bg-gradient-to-t from-black/60 to-transparent p-5 text-sm text-white">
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
              { n: conteos.momentos, etiqueta: "momentos", href: "/historia" },
              { n: conteos.medios, etiqueta: "recuerdos", href: "/galeria" },
              { n: conteos.lugares, etiqueta: "lugares", href: "/mapa" },
            ].map((e, i) => (
              <Revelar key={e.etiqueta} retraso={i * 0.07}>
                <Link
                  href={e.href}
                  direccion="adelante"
                  className="tarjeta block px-2 py-5 text-center"
                >
                  <span className="titulo block text-[1.9rem] leading-none text-tinta">{e.n}</span>
                  <span className="mt-2 block text-[10px] uppercase tracking-[0.18em] text-tinta-suave">
                    {e.etiqueta}
                  </span>
                </Link>
              </Revelar>
            ))}
          </div>
        </section>

        <section className="mt-10 px-6">
          <Cuentas cuentas={cuentas} />
        </section>

        <section className="mt-4 px-6">
          <Link
            href="/nuestro-ano"
            direccion="adelante"
            className="flex items-center gap-3 rounded-2xl border border-rosa/40 bg-rosa-suave/40 px-5 py-4 active:scale-[0.99]"
          >
            <Sparkles size={17} className="shrink-0 text-rosa-profundo" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-tinta">Nuestro año</span>
              <span className="block text-xs text-tinta-suave">
                El resumen del año, a pantalla completa
              </span>
            </span>
          </Link>
        </section>

        <section className="mt-10">
          <Baraja momentos={momentos} portadas={portadas} />
        </section>

        <footer className="mt-12 flex flex-col items-center gap-4 px-6 text-center">
          <p className="titulo text-base italic text-tinta-suave">{PAREJA.subtitulo}</p>
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="text-[11px] uppercase tracking-[0.2em] text-tinta-suave/60"
            >
              añadir
            </Link>
            <span className="text-tinta-suave/30" aria-hidden>
              ·
            </span>
            <AjusteMovimiento />
          </div>
        </footer>
      </>
    </Pagina>
  );
}
