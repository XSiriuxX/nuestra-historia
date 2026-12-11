import type { MetadataRoute } from "next";
import { PAREJA } from "@/lib/pareja";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: PAREJA.titulo,
    short_name: PAREJA.nombreA.slice(0, 1) + "&" + PAREJA.nombreB.slice(0, 1),
    description: PAREJA.subtitulo,
    start_url: "/",
    display: "standalone",
    background_color: "#fffbf7",
    theme_color: "#fffbf7",
    orientation: "portrait",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icono-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
