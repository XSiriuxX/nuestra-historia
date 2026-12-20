import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="grid min-h-[70svh] place-items-center px-8 text-center">
      <div>
        <p className="titulo text-5xl text-rosa">✦</p>
        <h1 className="titulo mt-4 text-3xl text-tinta">Aquí no hay nada</h1>
        <p className="mt-2 text-sm text-tinta-suave">Este recuerdo no existe o se ha movido.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-rosa px-6 py-3 text-sm font-medium text-white"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
