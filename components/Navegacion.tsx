"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Heart, Images, Music, MapPin, Mail } from "lucide-react";

const PESTANAS = [
  { href: "/", etiqueta: "Inicio", Icono: Heart },
  { href: "/historia", etiqueta: "Historia", Icono: Images },
  { href: "/canciones", etiqueta: "Canciones", Icono: Music },
  { href: "/mapa", etiqueta: "Mapa", Icono: MapPin },
  { href: "/cartas", etiqueta: "Cartas", Icono: Mail },
];

export default function Navegacion() {
  const ruta = usePathname();
  if (ruta?.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[520px] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-stretch justify-between gap-1 rounded-[1.75rem] border border-borde bg-marfil/85 p-1.5 shadow-[0_8px_30px_-12px_rgba(72,49,54,0.28)] backdrop-blur-xl">
        {PESTANAS.map(({ href, etiqueta, Icono }) => {
          const activa = href === "/" ? ruta === "/" : ruta?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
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
