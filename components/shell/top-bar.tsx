"use client";

import { CalendarDays } from "lucide-react";

import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { CurrentDate } from "@/components/shell/current-date";
import { QuickHelpButton } from "@/components/shell/quick-help";
import { UserMenu } from "@/components/shell/user-menu";

/**
 * Barra superior de cada página:
 * muestra breadcrumbs contextuales, fecha local, ayuda rápida por perfil y menú permanente de identidad
 * sin duplicar badges ni jerga técnica.
 */
export function TopBar() {
  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-xs px-4xl pt-xl max-[1100px]:px-xl max-[900px]:px-lg">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="inline-flex items-center gap-2xs text-meta text-ink-muted">
          <CalendarDays aria-hidden="true" className="size-4 text-win-orange" />
          <CurrentDate />
        </span>

        <div className="flex flex-wrap items-center gap-sm">
          <QuickHelpButton />
          <UserMenu />
        </div>
      </div>

      <Breadcrumbs />
    </div>
  );
}
