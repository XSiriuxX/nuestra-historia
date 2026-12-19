"use client";

import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";

export type Estallido = { id: number; x: number; y: number };

/** Los corazones que salen del dedo al tocar dos veces una foto. */
export default function Corazones({ estallidos }: { estallidos: Estallido[] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden">
      <AnimatePresence>
        {estallidos.map((e) => (
          <motion.div key={e.id} className="absolute" style={{ left: e.x, top: e.y }}>
            {/* el grande, el que marca el gesto */}
            <motion.span
              initial={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
              animate={{ scale: [0, 1.25, 1], opacity: [0, 1, 0] }}
              transition={{ duration: 0.9, times: [0, 0.3, 1] }}
              className="absolute block text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
            >
              <Heart size={78} fill="currentColor" strokeWidth={0} />
            </motion.span>

            {/* y los pequeños, que se van flotando */}
            {[...Array(7)].map((_, i) => {
              const angulo = -Math.PI / 2 + (i - 3) * 0.34;
              const dist = 70 + ((i * 37) % 60);
              return (
                <motion.span
                  key={i}
                  initial={{ scale: 0.3, opacity: 0, x: "-50%", y: "-50%" }}
                  animate={{
                    scale: [0.3, 1, 0.75],
                    opacity: [0, 1, 0],
                    x: `calc(-50% + ${Math.cos(angulo) * dist}px)`,
                    y: `calc(-50% + ${Math.sin(angulo) * dist}px)`,
                  }}
                  transition={{ duration: 1.3, delay: i * 0.035, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute block text-[#f3a9b4]"
                >
                  <Heart size={20 + (i % 3) * 7} fill="currentColor" strokeWidth={0} />
                </motion.span>
              );
            })}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
