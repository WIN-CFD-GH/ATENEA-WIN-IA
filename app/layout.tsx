import type { Metadata } from "next";
import type { ReactNode } from "react";

import { RoleProvider } from "@/components/auth/role-context";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { TopBar } from "@/components/shell/top-bar";
import { APP_CONTENT_ID } from "@/lib/nav/app-nav";

import styles from "./shell.module.css";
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
          <div className={styles.shell}>
            <AppSidebar />
            <div id={APP_CONTENT_ID} className={styles.content}>
              <TopBar />
              <main className={styles.main}>{children}</main>
            </div>
          </div>
        </RoleProvider>
      </body>
    </html>
  );
}
