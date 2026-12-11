"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { supabaseNavegador } from "@/lib/supabase/client";
import { Boton, Campo, Entrada } from "./Campos";

export default function Login({ configurado }: { configurado: boolean }) {
  const [correo, setCorreo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const sb = supabaseNavegador();
    if (!sb) return;

    setCargando(true);
    const { error } = await sb.auth.signInWithOtp({
      email: correo,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setCargando(false);

    if (error) return toast.error(error.message);
    setEnviado(true);
  }

  return (
    <div className="px-6 pt-[max(3rem,env(safe-area-inset-top))]">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-tinta-suave transition-colors active:text-tinta"
      >
        <ArrowLeft size={15} aria-hidden />
        Volver
      </Link>

      <h1 className="titulo mt-8 text-[2.3rem] leading-tight text-tinta">Solo nosotros</h1>
      <p className="mt-3 text-sm leading-relaxed text-tinta-suave">
        Este panel es privado. Te llega un enlace al correo y entras sin contraseña.
      </p>

      {!configurado ? (
        <div className="tarjeta mt-8 p-5">
          <p className="text-sm leading-relaxed text-tinta">
            Todavía no hay credenciales de Supabase. La app funciona con contenido de ejemplo.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-tinta-suave">
            Rellena <code className="rounded bg-arena px-1 py-0.5">.env.local</code> siguiendo{" "}
            <code className="rounded bg-arena px-1 py-0.5">.env.example</code> y vuelve a cargar.
            Los pasos están en el README.
          </p>
        </div>
      ) : enviado ? (
        <div className="tarjeta mt-8 p-5">
          <p className="titulo text-xl text-tinta">Revisa tu correo</p>
          <p className="mt-2 text-sm leading-relaxed text-tinta-suave">
            Te hemos mandado un enlace a <span className="text-tinta">{correo}</span>. Ábrelo en
            este mismo móvil.
          </p>
        </div>
      ) : (
        <form onSubmit={enviar} className="mt-8 space-y-4">
          <Campo etiqueta="Tu correo">
            <Entrada
              type="email"
              required
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </Campo>
          <Boton cargando={cargando}>Enviarme el enlace</Boton>
        </form>
      )}
    </div>
  );
}
