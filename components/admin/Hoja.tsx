"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect } from "react";

/** Panel que sube desde abajo, como las hojas de ajustes del teléfono. */
export default function Hoja({
  abierta,
  titulo,
  alCerrar,
  children,
}: {
  abierta: boolean;
  titulo: string;
  alCerrar: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!abierta) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [abierta]);

  return (
    <AnimatePresence>
      {abierta && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={alCerrar}
            className="fixed inset-0 z-[90] bg-tinta/40 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-x-0 bottom-0 z-[91] max-h-[88svh] overflow-y-auto rounded-t-3xl border-t border-borde bg-crema pb-[max(1.5rem,env(safe-area-inset-bottom))]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-borde/70 bg-crema/95 px-5 py-3.5 backdrop-blur">
              <h2 className="truncate text-sm font-medium text-tinta">{titulo}</h2>
              <button
                type="button"
                onClick={alCerrar}
                aria-label="Cerrar"
                className="shrink-0 rounded-full p-1.5 text-tinta-suave active:bg-arena"
              >
                <X size={18} />
              </button>
            </div>
            <div className="px-5 pt-4">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
