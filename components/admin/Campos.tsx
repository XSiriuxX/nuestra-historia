"use client";

const BASE =
  "w-full rounded-xl border border-borde bg-marfil px-3.5 py-2.5 text-[15px] text-tinta outline-none transition-colors placeholder:text-tinta-suave/60 focus:border-rosa";

export function Etiqueta({ children }: { children: React.ReactNode }) {
  return <span className="mb-1.5 block text-xs font-medium text-tinta-suave">{children}</span>;
}

export function Campo({
  etiqueta,
  children,
}: {
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <Etiqueta>{etiqueta}</Etiqueta>
      {children}
    </label>
  );
}

export function Entrada(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${BASE} ${props.className ?? ""}`} />;
}

export function Area(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${BASE} min-h-28 resize-y ${props.className ?? ""}`} />;
}

export function Lista(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${BASE} ${props.className ?? ""}`} />;
}

export function Boton({
  cargando,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { cargando?: boolean }) {
  return (
    <button
      {...props}
      disabled={cargando || props.disabled}
      className="w-full rounded-full bg-rosa py-3 text-sm font-medium text-white transition-opacity active:opacity-80 disabled:opacity-50"
    >
      {cargando ? "Guardando…" : children}
    </button>
  );
}
