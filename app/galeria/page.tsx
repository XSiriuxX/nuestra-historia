import Cabecera from "@/components/Cabecera";
import Galeria from "@/components/Galeria";
import ModoHistorias from "@/components/ModoHistorias";
import Vacio from "@/components/Vacio";
import { getMedios } from "@/lib/datos";
import Pagina from "@/components/Pagina";

export const dynamic = "force-dynamic";
export const metadata = { title: "Galería" };

export default async function PaginaGaleria() {
  const medios = await getMedios();

  return (
    <Pagina>
      <>
        <Cabecera
          sobretitulo="el archivo entero"
          titulo="Galería"
          descripcion={`${medios.length} recuerdos guardados.`}
        />

        {medios.length === 0 ? (
          <Vacio titulo="Aún no hay fotos" texto="Sube las primeras desde el panel de añadir." />
        ) : (
          <>
            <div className="px-6 pb-6">
              <ModoHistorias medios={medios} />
            </div>
            <Galeria medios={medios} agrupado />
          </>
        )}
      </>
    </Pagina>
  );
}
