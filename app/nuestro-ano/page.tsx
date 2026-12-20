import Link from "@/components/Enlace";
import { X } from "lucide-react";
import NuestroAno, { type Lamina } from "@/components/NuestroAno";
import Vacio from "@/components/Vacio";
import { getAjustes, getCanciones, getLugares, getMedios, getMomentos } from "@/lib/datos";
import { mesBonito } from "@/lib/fechas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuestro año" };

export default async function PaginaNuestroAno() {
  const [ajustes, medios, momentos, lugares, canciones] = await Promise.all([
    getAjustes(),
    getMedios(),
    getMomentos(),
    getLugares(),
    getCanciones(),
  ]);

  // El año del resumen es el último que tenga algo guardado, no el del
  // calendario: si no, en enero (o con las fotos del año pasado) sale vacío.
  const anios = [...medios, ...momentos]
    .map((x) => x.fecha?.slice(0, 4))
    .filter((a): a is string => Boolean(a));
  const anio = anios.length > 0 ? Math.max(...anios.map(Number)) : new Date().getFullYear();
  const deEsteAnio = <T extends { fecha: string | null }>(xs: T[]) =>
    xs.filter((x) => x.fecha?.startsWith(String(anio)));

  const fotos = deEsteAnio(medios).filter((m) => m.tipo !== "video");
  const sitios = deEsteAnio(lugares).filter((l) => l.visitado);
  const momentosAnio = deEsteAnio(momentos);

  // El mes que más recuerdos dejó
  const porMes = new Map<string, number>();
  fotos.forEach((f) => {
    const k = f.fecha!.slice(0, 7);
    porMes.set(k, (porMes.get(k) ?? 0) + 1);
  });
  const mejorMes = [...porMes.entries()].sort((a, b) => b[1] - a[1])[0];

  if (fotos.length === 0 && momentosAnio.length === 0) {
    return (
      <div className="grid min-h-[100svh] place-items-center px-6">
        <Vacio
          titulo={`Todavía no hay nada de ${anio}`}
          texto="Sube fotos o escribe un momento y vuelve por aquí."
          accion={false}
        />
      </div>
    );
  }

  const azar = (n: number) => fotos[Math.floor((fotos.length - 1) * n)]?.url ?? null;

  const laminas: Lamina[] = [
    {
      titular: `Nuestro ${anio}`,
      pie: `${ajustes.nombre_a} y ${ajustes.nombre_b}`,
      foto: azar(0.1),
    },
    ...(fotos.length > 0
      ? [
          {
            cifra: fotos.length,
            titular: fotos.length === 1 ? "foto guardada" : "fotos guardadas",
            pie: "Cada una porque valía la pena acordarse.",
            foto: azar(0.35),
          },
        ]
      : []),
    ...(momentosAnio.length > 0
      ? [
          {
            cifra: momentosAnio.length,
            titular: momentosAnio.length === 1 ? "momento contado" : "momentos contados",
            pie: momentosAnio[0]?.titulo,
            foto: azar(0.55),
          },
        ]
      : []),
    ...(sitios.length > 0
      ? [
          {
            cifra: sitios.length,
            titular: sitios.length === 1 ? "sitio nuevo" : "sitios nuevos",
            pie: sitios
              .map((l) => l.nombre)
              .slice(0, 4)
              .join(" · "),
            foto: azar(0.72),
          },
        ]
      : []),
    ...(mejorMes
      ? [
          {
            cifra: mejorMes[1],
            titular: `recuerdos en ${mesBonito(`${mejorMes[0]}-01`)}`,
            pie: "El mes que más nos dejó.",
            foto: azar(0.85),
          },
        ]
      : []),
    ...(canciones.length > 0
      ? [
          {
            titular: canciones[0].titulo,
            pie: `La última que nos dedicamos · ${canciones[0].artista}`,
            foto: azar(0.95),
          },
        ]
      : []),
    {
      titular: "Y lo que viene",
      pie: "Nos queda todo el año siguiente por llenar.",
      foto: azar(0.2),
    },
  ];

  // -mb-36 cancela el hueco que el layout deja para la barra de pestañas
  return (
    <div className="relative -mb-36">
      <Link
        href="/"
        direccion="atras"
        aria-label="Cerrar"
        className="absolute right-4 top-[max(2.6rem,calc(env(safe-area-inset-top)+1.6rem))] z-30 grid size-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md active:scale-95"
      >
        <X size={17} />
      </Link>

      <NuestroAno laminas={laminas} />
    </div>
  );
}
