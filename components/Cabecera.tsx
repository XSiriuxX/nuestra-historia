import TextoRevelado from "./TextoRevelado";

export default function Cabecera({
  sobretitulo,
  titulo,
  descripcion,
}: {
  sobretitulo?: string;
  titulo: string;
  descripcion?: string;
}) {
  return (
    <header className="px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-6">
      {sobretitulo && <p className="capitular mb-3 text-rosa-profundo">{sobretitulo}</p>}
      <TextoRevelado
        texto={titulo}
        retraso={0.08}
        className="titulo text-[2.6rem] leading-[1.05] text-tinta"
      />
      {descripcion && (
        <p className="mt-3 max-w-[34ch] text-[0.95rem] leading-relaxed text-tinta-suave">
          {descripcion}
        </p>
      )}
    </header>
  );
}
