import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Mesa from "@/components/Mesa";
import Vacio from "@/components/Vacio";
import Pagina from "@/components/Pagina";
import { getMedios } from "@/lib/datos";

export const dynamic = "force-dynamic";
export const metadata = { title: "La mesa" };

export default async function PaginaMesa() {
  const medios = await getMedios();

  return (
    <Pagina>
      <>
        <header className="px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-5">
          <Link
            href="/galeria"
            transitionTypes={["nav-atras"]}
            className="mb-3 inline-flex items-center gap-1.5 text-xs text-tinta-suave active:opacity-70"
          >
            <ArrowLeft size={14} /> Galería
          </Link>
          <p className="capitular text-rosa-profundo">como si estuvieran impresas</p>
          <h1 className="titulo peso-entrada mt-2.5 text-[2.6rem] leading-[1.05] text-tinta">
            La mesa
          </h1>
          <p className="mt-3 max-w-[34ch] text-[0.95rem] leading-relaxed text-tinta-suave">
            Arrástralas con el dedo y déjalas donde quieras.
          </p>
        </header>

        {medios.length === 0 ? (
          <Vacio titulo="No hay fotos todavía" texto="Sube unas cuantas y vuelve por aquí." />
        ) : (
          <Mesa medios={medios} />
        )}
      </>
    </Pagina>
  );
}
