import TextoRevelado from "./TextoRevelado";
import Animacion, { type NombreAnimacion } from "./Animacion";

export default function Cabecera({
  sobretitulo,
  titulo,
  descripcion,
  animacion,
}: {
  sobretitulo?: string;
  titulo: string;
  descripcion?: string;
  animacion?: NombreAnimacion;
}) {
  return (
    <header className="relative px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-6">
      {animacion && (
        <Animacion
          nombre={animacion}
          bucle
          className="pointer-events-none absolute right-3 top-[max(1.2rem,env(safe-area-inset-top))] h-[88px] w-[88px] opacity-95"
        />
      )}
      {sobretitulo && <p className="capitular mb-3 text-rosa-profundo">{sobretitulo}</p>}
      <TextoRevelado
        texto={titulo}
        retraso={0.08}
        className="titulo peso-entrada text-[2.6rem] leading-[1.05] text-tinta"
      />
      {descripcion && (
        <p className="mt-3 max-w-[34ch] text-[0.95rem] leading-relaxed text-tinta-suave">
          {descripcion}
        </p>
      )}
    </header>
  );
}
