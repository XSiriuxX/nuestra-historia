export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando…</span>
      <span className="esqueleto block h-[78svh] w-full" />
      <div className="-mt-10 px-6">
        <span className="esqueleto block h-48 rounded-3xl" />
      </div>
    </div>
  );
}
