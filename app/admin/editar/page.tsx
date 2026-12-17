import { haySupabase, usuarioActual } from "@/lib/supabase/server";
import { getCanciones, getCartas, getLugares, getMedios, getMomentos } from "@/lib/datos";
import Login from "@/components/admin/Login";
import Editor from "@/components/admin/Editor";

export const metadata = { title: "Editar" };
export const dynamic = "force-dynamic";

export default async function Editar() {
  const usuario = await usuarioActual();
  if (!usuario) return <Login configurado={haySupabase} />;

  const [medios, momentos, lugares, canciones, cartas] = await Promise.all([
    getMedios(),
    getMomentos(),
    getLugares(),
    getCanciones(),
    getCartas(),
  ]);

  return (
    <Editor
      medios={medios}
      momentos={momentos}
      lugares={lugares}
      canciones={canciones}
      cartas={cartas}
    />
  );
}
