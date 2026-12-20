/**
 * El esqueleto que se pinta al instante al cambiar de pestaña.
 * Mantiene la misma silueta que la pantalla real para que no salte nada.
 */
export default function Cargando({
  forma = "tarjetas",
}: {
  forma?: "tarjetas" | "cuadricula" | "mapa";
}) {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando…</span>

      <header className="px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-6">
        <span className="esqueleto block h-3 w-28 rounded-full" />
        <span className="esqueleto mt-4 block h-10 w-3/5 rounded-xl" />
        <span className="esqueleto mt-3 block h-3 w-4/5 rounded-full" />
      </header>

      {forma === "cuadricula" && (
        <div className="grid grid-cols-3 gap-1 px-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="esqueleto block aspect-square rounded-lg" />
          ))}
        </div>
      )}

      {forma === "tarjetas" && (
        <div className="space-y-4 px-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className="esqueleto block h-44 rounded-3xl" />
          ))}
        </div>
      )}

      {forma === "mapa" && (
        <div className="px-6">
          <span className="esqueleto mx-auto block size-[300px] rounded-full" />
          <span className="esqueleto mt-6 block h-[50svh] rounded-3xl" />
        </div>
      )}
    </div>
  );
}
