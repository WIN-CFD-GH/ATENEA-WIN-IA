import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AppSidebar } from "@/components/shell/app-sidebar";
import { TopBar } from "@/components/shell/top-bar";
import { APP_CONTENT_ID } from "@/lib/nav/app-nav";

import styles from "./shell.module.css";
import { bodyFont, displayFont } from "./typography";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Roleplay WIN IA",
    template: "%s · Roleplay WIN IA",
  },
  description:
    "Análisis de llamadas de venta con IA y práctica con roleplay de voz, con datos simulados.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <div className={styles.shell}>
          <AppSidebar />
          <div id={APP_CONTENT_ID} className={styles.content}>
            <TopBar />
            <main className={styles.main}>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
