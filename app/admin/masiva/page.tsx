import { haySupabase, usuarioActual } from "@/lib/supabase/server";
import { getLugares, getMomentos } from "@/lib/datos";
import Login from "@/components/admin/Login";
import CargaMasiva from "@/components/admin/CargaMasiva";

export const metadata = { title: "Carga masiva" };
export const dynamic = "force-dynamic";

export default async function PaginaMasiva() {
  const usuario = await usuarioActual();
  if (!usuario) return <Login configurado={haySupabase} />;

  const [momentos, lugares] = await Promise.all([getMomentos(), getLugares()]);
  return <CargaMasiva momentos={momentos} lugares={lugares} />;
}
