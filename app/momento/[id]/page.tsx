import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Music } from "lucide-react";
import Galeria from "@/components/Galeria";
import { getMomento } from "@/lib/datos";
import { fechaBonita } from "@/lib/fechas";
import { ETIQUETA_TIPO } from "@/lib/types";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";

export default async function PaginaMomento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const momento = await getMomento(id);
  if (!momento) notFound();

  return (
    <Pagina>
      <article>
        <div className="px-6 pt-[max(2rem,env(safe-area-inset-top))]">
          <Link
            href="/historia"
            transitionTypes={["nav-atras"]}
            className="inline-flex items-center gap-1.5 text-sm text-tinta-suave transition-colors active:text-tinta"
          >
            <ArrowLeft size={15} aria-hidden />
            Historia
          </Link>
        </div>

        <header className="px-6 pt-6 pb-7">
          <p className="capitular text-rosa-profundo">{ETIQUETA_TIPO[momento.tipo]}</p>
          <h1 className="titulo mt-3 text-[2.4rem] leading-[1.06] text-tinta">{momento.titulo}</h1>
          <p className="mt-2.5 text-sm text-tinta-suave">{fechaBonita(momento.fecha)}</p>
        </header>

        {momento.relato && (
          <div className="px-6 pb-7">
            <p className="whitespace-pre-line text-[1.02rem] leading-[1.8] text-tinta">
              {momento.relato}
            </p>
          </div>
        )}

        {(momento.lugar || momento.cancion) && (
          <div className="space-y-3 px-6 pb-7">
            {momento.lugar && (
              <Link
                href="/mapa"
                transitionTypes={["nav-adelante"]}
                className="tarjeta flex items-center gap-3 p-4"
              >
                <MapPin size={17} className="shrink-0 text-rosa-profundo" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-tinta">
                    {momento.lugar.nombre}
                  </span>
                  <span className="block truncate text-xs text-tinta-suave">
                    {[momento.lugar.ciudad, momento.lugar.pais].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </Link>
            )}

            {momento.cancion && (
              <div className="tarjeta p-4">
                <div className="flex items-center gap-3">
                  <Music size={17} className="shrink-0 text-rosa-profundo" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-tinta">
                      {momento.cancion.titulo}
                    </span>
                    <span className="block truncate text-xs text-tinta-suave">
                      {momento.cancion.artista}
                    </span>
                  </span>
                </div>
                {momento.cancion.spotify_id && (
                  <iframe
                    title={`${momento.cancion.titulo} en Spotify`}
                    src={`https://open.spotify.com/embed/track/${momento.cancion.spotify_id}?theme=0`}
                    width="100%"
                    height="80"
                    loading="lazy"
                    allow="encrypted-media; clipboard-write"
                    className="mt-3 rounded-xl border-0"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {momento.medios.length > 0 && (
          <section>
            <h2 className="capitular px-6 pb-3 text-tinta-suave">
              {momento.medios.length} {momento.medios.length === 1 ? "recuerdo" : "recuerdos"}
            </h2>
            <Galeria medios={momento.medios} />
          </section>
        )}
      </article>
    </Pagina>
  );
}
