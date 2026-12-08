import type { Metadata } from "next";
import type { ReactNode } from "react";

import { RoleProvider } from "@/components/auth/role-context";
import { AppShell } from "@/components/shell/app-shell";

import { bodyFont, displayFont } from "./typography";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ATENEA · Roleplay WIN IA",
    template: "%s · ATENEA WIN IA",
  },
  description:
    "Plataforma corporativa ATENEA: academias de entrenamiento con IA, seguimiento de supervisores y gestión de calidad.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <RoleProvider>
          <AppShell>{children}</AppShell>
        </RoleProvider>
      </body>
    </html>
  );
}
