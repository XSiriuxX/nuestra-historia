"use client";

import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { vibrar } from "@/lib/haptica";

export default function BotonAzar({ ids }: { ids: string[] }) {
  const router = useRouter();
  if (ids.length === 0) return null;

  return (
    <button
      type="button"
      onClick={() => {
        vibrar("toque");
        router.push(`/momento/${ids[Math.floor(Math.random() * ids.length)]}`);
      }}
      className="flex w-full items-center justify-center gap-2.5 rounded-full border border-borde bg-marfil py-3.5 text-sm font-medium text-tinta transition-colors active:bg-arena"
    >
      <Shuffle size={16} className="text-rosa-profundo" aria-hidden />
      Llévame a un recuerdo cualquiera
    </button>
  );
}
