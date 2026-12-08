"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import styles from "@/app/shell.module.css";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { TopBar } from "@/components/shell/top-bar";
import { APP_CONTENT_ID } from "@/lib/nav/app-nav";

const STANDALONE_ROUTES = ["/login"];

function isStandaloneRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return STANDALONE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

/**
 * Envuelve las rutas con el shell corporativo (sidebar + topbar),
 * excepto en pantallas de acceso independientes como `/login`.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (isStandaloneRoute(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className={styles.shell}>
      <AppSidebar />
      <div id={APP_CONTENT_ID} className={styles.content}>
        <TopBar />
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
