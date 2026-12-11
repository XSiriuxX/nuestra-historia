import { haySupabase, usuarioActual } from "@/lib/supabase/server";
import { getAjustes, getCanciones, getLugares, getMomentos } from "@/lib/datos";
import Login from "@/components/admin/Login";
import Panel from "@/components/admin/Panel";

export const metadata = { title: "Añadir" };
export const dynamic = "force-dynamic";

export default async function Admin() {
  const usuario = await usuarioActual();

  if (!usuario) return <Login configurado={haySupabase} />;

  const [ajustes, momentos, lugares, canciones] = await Promise.all([
    getAjustes(),
    getMomentos(),
    getLugares(),
    getCanciones(),
  ]);

  return (
    <Panel
      momentos={momentos}
      lugares={lugares}
      canciones={canciones}
      nombreA={ajustes.nombre_a}
      nombreB={ajustes.nombre_b}
      correo={usuario.email ?? ""}
    />
  );
}
