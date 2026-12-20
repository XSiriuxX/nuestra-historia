import Cabecera from "@/components/Cabecera";
import FondoDisco from "@/components/FondoDisco";
import TarjetaCancion from "@/components/TarjetaCancion";
import Vacio from "@/components/Vacio";
import Revelar from "@/components/Revelar";
import { getAjustes, getCanciones } from "@/lib/datos";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";
export const metadata = { title: "Canciones" };

export default async function PaginaCanciones() {
  const [ajustes, canciones] = await Promise.all([getAjustes(), getCanciones()]);

  const bloques = [
    { clave: "ambos", titulo: "Nuestras canciones", lista: canciones.filter((c) => c.dedicada_por === "ambos") },
    { clave: "a", titulo: `De ${ajustes.nombre_a} para ${ajustes.nombre_b}`, lista: canciones.filter((c) => c.dedicada_por === "a") },
    { clave: "b", titulo: `De ${ajustes.nombre_b} para ${ajustes.nombre_a}`, lista: canciones.filter((c) => c.dedicada_por === "b") },
  ].filter((b) => b.lista.length > 0);

  return (
    <Pagina>
      <>
        <FondoDisco />

        <Cabecera
          sobretitulo="nuestra banda sonora"
          titulo="Canciones"
          descripcion="Las que nos dedicamos y las que son de los dos."
        />

        {canciones.length === 0 ? (
          <Vacio
            titulo="Todavía no hay canciones"
            texto="Busca en el chat los enlaces de Spotify que os habéis mandado: están casi todas ahí."
          />
        ) : (
          <div className="space-y-9 px-6">
            {bloques.map((b) => (
              <section key={b.clave}>
                <h2 className="capitular mb-3 text-tinta-suave">{b.titulo}</h2>
                <div className="space-y-3">
                  {b.lista.map((c, i) => (
                    <Revelar key={c.id} retraso={Math.min(i, 5) * 0.05}>
                      <TarjetaCancion
                        cancion={c}
                        nombreA={ajustes.nombre_a}
                        nombreB={ajustes.nombre_b}
                      />
                    </Revelar>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </>
    </Pagina>
  );
}
