"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const CLAVE = "nuestra-historia:intro-vista";

/** Solo la primera vez: pantalla en negro, los nombres, y entra la app. */
export default function Intro({ titulo, dias }: { titulo: string; dias: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let vista = "1";
    try {
      vista = window.localStorage.getItem(CLAVE) ?? "";
    } catch {
      vista = "1";
    }
    if (!vista) {
      setVisible(true);
      const t = setTimeout(() => {
        setVisible(false);
        try {
          window.localStorage.setItem(CLAVE, "1");
        } catch {
          /* modo privado: simplemente se volverá a ver */
        }
      }, 4200);
      return () => clearTimeout(t);
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[70] grid place-items-center bg-[#171012] px-8 text-center"
        >
          <div>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="capitular text-[#e7a3ac]"
            >
              nuestra historia
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="titulo mt-5 text-[2.9rem] leading-tight text-[#f6eae8]"
            >
              {titulo}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 2.1 }}
              className="mt-6 text-sm text-[#bda4a8]"
            >
              {dias.toLocaleString("es")} días, y contando
            </motion.p>
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3.2 }}
            className="absolute bottom-10 text-[11px] tracking-widest text-[#8d7277]"
          >
            toca para continuar
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
