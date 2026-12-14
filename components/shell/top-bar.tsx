"use client";

import { CalendarDays } from "lucide-react";

import { CurrentDate } from "@/components/shell/current-date";
import { UserMenu } from "@/components/shell/user-menu";

/**
 * Barra superior de cada página:
 * muestra la fecha y hora local del sistema y el menú permanente de identidad del usuario
 * (nombre, correo, rol y academia) sin duplicar badges ni jerga técnica.
 */
export function TopBar() {
  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-sm px-4xl pt-xl max-[1100px]:px-xl max-[900px]:px-lg">
      <span className="inline-flex items-center gap-2xs text-meta text-ink-muted">
        <CalendarDays aria-hidden="true" className="size-4 text-win-orange" />
        <CurrentDate />
      </span>

      <div className="flex flex-wrap items-center gap-sm">
        <UserMenu />
      </div>
    </div>
  );
}
