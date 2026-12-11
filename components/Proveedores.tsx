"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

export default function Proveedores({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "var(--marfil)",
            color: "var(--tinta)",
            border: "1px solid var(--borde)",
            borderRadius: "1rem",
            fontFamily: "var(--font-sans)",
          },
        }}
      />
    </ThemeProvider>
  );
}
