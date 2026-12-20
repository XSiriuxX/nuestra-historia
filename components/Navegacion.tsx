"use client";

import Link from "@/components/Enlace";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Heart, Images, Music, MapPin, Mail } from "lucide-react";
import BarraMusica from "./BarraMusica";

const PESTANAS = [
  { href: "/", etiqueta: "Inicio", Icono: Heart },
  { href: "/historia", etiqueta: "Historia", Icono: Images },
  { href: "/canciones", etiqueta: "Canciones", Icono: Music },
  { href: "/mapa", etiqueta: "Mapa", Icono: MapPin },
  { href: "/cartas", etiqueta: "Cartas", Icono: Mail },
];

const esActiva = (href: string, ruta: string | null) =>
  href === "/" ? ruta === "/" : Boolean(ruta?.startsWith(href));

export default function Navegacion() {
  const ruta = usePathname();
  // El resumen del año va a pantalla completa, sin nada encima
  if (ruta?.startsWith("/admin") || ruta === "/nuestro-ano") return null;

  // Para saber si el contenido tiene que salir hacia la izquierda o la derecha
  const indiceActual = PESTANAS.findIndex((p) => esActiva(p.href, ruta));

  return (
    <nav
      aria-label="Navegación principal"
      style={{ viewTransitionName: "barra" }}
      className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[520px] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <BarraMusica />

      <div className="vidrio flex items-stretch justify-between gap-1 rounded-[1.75rem] p-1.5">
        {PESTANAS.map(({ href, etiqueta, Icono }, i) => {
          const activa = esActiva(href, ruta);
          return (
            <Link
              key={href}
              href={href}
              direccion={i > indiceActual ? "adelante" : "atras"}
              aria-current={activa ? "page" : undefined}
              className="relative flex flex-1 flex-col items-center gap-1 rounded-[1.4rem] px-1 py-2.5"
            >
              {activa && (
                <motion.span
                  layoutId="pestana-activa"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-[1.4rem] bg-rosa-suave"
                />
              )}
              <Icono
                size={19}
                strokeWidth={activa ? 2.1 : 1.6}
                className={`relative z-10 transition-colors ${
                  activa ? "text-rosa-profundo" : "text-tinta-suave"
                }`}
                aria-hidden
              />
              <span
                className={`relative z-10 text-[10px] font-medium tracking-wide transition-colors ${
                  activa ? "text-rosa-profundo" : "text-tinta-suave"
                }`}
              >
                {etiqueta}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
