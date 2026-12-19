import Cabecera from "@/components/Cabecera";
import TarjetaCarta from "@/components/TarjetaCarta";
import Vacio from "@/components/Vacio";
import Revelar from "@/components/Revelar";
import { getCartas } from "@/lib/datos";
import { parseISO } from "date-fns";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cartas" };

export default async function PaginaCartas() {
  const cartas = await getCartas();
  const hoy = new Date();
  const abiertas = cartas.filter((c) => parseISO(c.abrir_el) <= hoy);
  const cerradas = cartas.filter((c) => parseISO(c.abrir_el) > hoy);

  return (
    <Pagina>
      <>
        <Cabecera
          animacion="sobre"
          sobretitulo="para leer más adelante"
          titulo="Cartas"
          descripcion="Escritas hoy, cerradas hasta su día."
        />

        {cartas.length === 0 ? (
          <Vacio
            animacion="sobre"
            titulo="Aún no hay cartas"
            texto="Escribe una para dentro de un año. Es lo que más se agradece después."
          />
        ) : (
          <div className="space-y-9 px-6">
            {abiertas.length > 0 && (
              <section>
                <h2 className="capitular mb-3 text-tinta-suave">Se pueden abrir</h2>
                <div className="space-y-3">
                  {abiertas.map((c, i) => (
                    <Revelar key={c.id} retraso={i * 0.05}>
                      <TarjetaCarta carta={c} />
                    </Revelar>
                  ))}
                </div>
              </section>
            )}

            {cerradas.length > 0 && (
              <section>
                <h2 className="capitular mb-3 text-tinta-suave">Todavía no</h2>
                <div className="space-y-3">
                  {cerradas.map((c, i) => (
                    <Revelar key={c.id} retraso={i * 0.05}>
                      <TarjetaCarta carta={c} />
                    </Revelar>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </>
    </Pagina>
  );
}
