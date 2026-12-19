import Cabecera from "@/components/Cabecera";
import dynamicImport from "next/dynamic";

const Mapa = dynamicImport(() => import("@/components/Mapa"), {
  loading: () => <span className="esqueleto block h-[62dvh] rounded-3xl" />,
});
const Globo = dynamicImport(() => import("@/components/Globo"), {
  loading: () => <span className="esqueleto mx-auto block size-[300px] rounded-full" />,
});
import Vacio from "@/components/Vacio";
import { getLugares, getMedios } from "@/lib/datos";
import type { Medio } from "@/lib/types";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mapa" };

export default async function PaginaMapa() {
  const [lugares, medios] = await Promise.all([getLugares(), getMedios()]);

  const fotosPorLugar: Record<string, Medio[]> = {};
  medios.forEach((m) => {
    if (!m.place_id) return;
    (fotosPorLugar[m.place_id] ??= []).push(m);
  });

  const visitados = lugares.filter((l) => l.visitado);
  const pendientes = lugares.filter((l) => !l.visitado);
  const paises = new Set(visitados.map((l) => l.pais).filter(Boolean)).size;
  const ciudades = new Set(visitados.map((l) => l.ciudad ?? l.nombre)).size;

  return (
    <Pagina>
      <>
        <Cabecera
          sobretitulo="dónde hemos estado"
          titulo="Nuestro mapa"
          descripcion="Toca cualquier punto para ver qué pasó ahí."
        />

        {lugares.length === 0 ? (
          <Vacio
            titulo="El mapa está vacío"
            texto="Añade lugares con sus coordenadas: en Google Maps, clic derecho sobre el punto y se copian."
          />
        ) : (
          <>
            <div className="-mt-4 mb-2">
              <Globo lugares={lugares} />
            </div>

            <div className="px-6">
              <Mapa lugares={lugares} fotosPorLugar={fotosPorLugar} />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 px-6">
              {[
                { n: paises, etiqueta: paises === 1 ? "país" : "países" },
                { n: ciudades, etiqueta: ciudades === 1 ? "ciudad" : "ciudades" },
                { n: pendientes.length, etiqueta: "pendientes" },
              ].map((e) => (
                <div key={e.etiqueta} className="tarjeta px-2 py-5 text-center">
                  <span className="titulo block text-[1.9rem] leading-none text-tinta">{e.n}</span>
                  <span className="mt-2 block text-[10px] uppercase tracking-[0.18em] text-tinta-suave">
                    {e.etiqueta}
                  </span>
                </div>
              ))}
            </div>

            {pendientes.length > 0 && (
              <section className="mt-9 px-6">
                <h2 className="capitular mb-3 text-tinta-suave">Nos faltan</h2>
                <ul className="space-y-2">
                  {pendientes.map((l) => (
                    <li key={l.id} className="tarjeta flex items-center gap-3 px-4 py-3">
                      <span className="size-2 shrink-0 rounded-full border border-oro" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-tinta">
                          {l.nombre}
                        </span>
                        {l.pais && (
                          <span className="block truncate text-xs text-tinta-suave">{l.pais}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </>
    </Pagina>
  );
}
