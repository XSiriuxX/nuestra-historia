import Link from "next/link";
import { Heart } from "lucide-react";

/** La salida del panel: devuelve a la app, que es lo que ve Sofía. */
export default function VerLaApp() {
  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rosa/40 bg-rosa-suave/50 px-3.5 py-1.5 text-xs font-medium text-rosa-profundo active:scale-95"
    >
      <Heart size={13} strokeWidth={2} />
      Ver la app
    </Link>
  );
}
