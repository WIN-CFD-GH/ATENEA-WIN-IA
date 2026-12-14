"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { APP_NAV_ITEMS, NAV_SECTION_LABELS, activeNavKey } from "@/lib/nav/app-nav";

const EXTRA_LABELS: Record<string, string> = {
  perfil: "Mi Perfil",
  sesion: "Sesión",
  reportes: "Reportes",
};

export function Breadcrumbs() {
  const pathname = usePathname() ?? "/";
  if (pathname === "/" || pathname === "/login") return null;

  const activeKey = activeNavKey(pathname, APP_NAV_ITEMS);
  const navItem = activeKey ? APP_NAV_ITEMS.find((i) => i.key === activeKey) : undefined;
  const sectionLabel = navItem ? NAV_SECTION_LABELS[navItem.section] : null;

  const segments = pathname.split("/").filter(Boolean);
  const isSubRoute = navItem ? pathname !== navItem.href : segments.length > 0;
  const lastSegment = segments[segments.length - 1];
  const subLabel = lastSegment ? (EXTRA_LABELS[lastSegment] ?? "Detalle") : null;

  return (
    <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2xs text-meta text-ink-muted">
      <Link
        href="/"
        className="inline-flex items-center gap-3xs transition-colors hover:text-win-orange"
      >
        <Home aria-hidden="true" className="size-3.5" />
        <span>Inicio</span>
      </Link>

      {sectionLabel ? (
        <>
          <ChevronRight aria-hidden="true" className="size-3.5 text-ink-faint" />
          <span>{sectionLabel}</span>
        </>
      ) : null}

      {navItem ? (
        <>
          <ChevronRight aria-hidden="true" className="size-3.5 text-ink-faint" />
          {isSubRoute ? (
            <Link href={navItem.href} className="transition-colors hover:text-win-orange">
              {navItem.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-ink">
              {navItem.label}
            </span>
          )}
        </>
      ) : null}

      {isSubRoute && subLabel ? (
        <>
          <ChevronRight aria-hidden="true" className="size-3.5 text-ink-faint" />
          <span aria-current="page" className="font-medium text-ink">
            {subLabel}
          </span>
        </>
      ) : null}
    </nav>
  );
}
