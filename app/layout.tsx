import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/jost";
import "@fontsource-variable/caveat";
import "./globals.css";
import { PAREJA } from "@/lib/pareja";
import Proveedores from "@/components/Proveedores";
import Navegacion from "@/components/Navegacion";
import ProveedorMusica from "@/lib/reproductor";
import { getCanciones } from "@/lib/datos";

export const metadata: Metadata = {
  title: {
    default: PAREJA.titulo,
    template: `%s · ${PAREJA.titulo}`,
  },
  description: `${PAREJA.titulo} — ${PAREJA.subtitulo}`,
  applicationName: PAREJA.titulo,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: PAREJA.titulo,
  },
  // Sin esto, iOS usa un pantallazo de la web como icono
  icons: {
    icon: [
      { url: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icono-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  // Next ya solo pone la etiqueta moderna, y iPhone sigue mirando la suya:
  // sin ella la app guardada se abre con la barra de Safari encima.
  other: { "apple-mobile-web-app-capable": "yes" },
  openGraph: {
    title: PAREJA.titulo,
    description: PAREJA.subtitulo,
    type: "website",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffbf7" },
    { media: "(prefers-color-scheme: dark)", color: "#171012" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const canciones = await getCanciones();

  return (
    <html lang="es" suppressHydrationWarning className="h-full">
      <body className="min-h-full antialiased">
        <Proveedores>
          <ProveedorMusica canciones={canciones}>
            {/* Columna estrecha: pensada para movil, centrada en escritorio */}
            <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-[520px] flex-col">
              <main className="flex-1 pb-36">{children}</main>
              <Navegacion />
            </div>
          </ProveedorMusica>
        </Proveedores>
      </body>
    </html>
  );
}
