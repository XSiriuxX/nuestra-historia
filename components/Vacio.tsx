import Link from "next/link";

export default function Vacio({
  titulo,
  texto,
  accion = true,
}: {
  titulo: string;
  texto: string;
  accion?: boolean;
}) {
  return (
    <div className="tarjeta mx-6 flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="text-3xl text-rosa" aria-hidden>
        ❀
      </span>
      <p className="titulo text-xl text-tinta">{titulo}</p>
      <p className="max-w-[30ch] text-sm leading-relaxed text-tinta-suave">{texto}</p>
      {accion && (
        <Link
          href="/admin"
          className="mt-2 rounded-full bg-rosa px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Añadir el primero
        </Link>
      )}
    </div>
  );
}
