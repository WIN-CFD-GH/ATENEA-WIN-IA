"use client";

import { CalendarDays, FlaskConical, ShieldCheck } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import { CurrentDate } from "@/components/shell/current-date";
import { UserMenu } from "@/components/shell/user-menu";
import { ACADEMY_LABELS } from "@/lib/auth/academies";

/**
 * Barra superior de cada página (RFC-0050):
 * muestra el rol corporativo obtenido desde Supabase (sin selector manual),
 * fecha y hora local del sistema, y menú permanente de identidad del usuario.
 */
export function TopBar() {
  const { roleDef, academiaPrincipal, isAuthenticated } = useRole();

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-sm px-4xl pt-xl max-[1100px]:px-xl max-[900px]:px-lg">
      <div className="inline-flex items-center gap-2xs rounded-pill border border-line bg-surface px-md py-3xs shadow-sm">
        <ShieldCheck aria-hidden="true" className="size-4 text-win-orange" />
        <span className="text-meta font-semibold text-ink">{roleDef.label}</span>
        <span className="text-micro text-ink-muted">· {ACADEMY_LABELS[academiaPrincipal]}</span>
        {isAuthenticated ? (
          <span className="ml-2xs rounded-pill bg-tint-ready-bg px-xs py-[1px] text-micro font-medium text-tint-ready-ink">
            Supabase Auth
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-sm">
        <span className="inline-flex items-center gap-2xs text-meta text-ink-muted">
          <CalendarDays aria-hidden="true" className="size-4" />
          <CurrentDate />
        </span>
        <span className="inline-flex items-center gap-2xs rounded-pill border border-tint-note-line bg-tint-note-bg px-md py-3xs text-meta font-medium text-tint-note-ink">
          <FlaskConical aria-hidden="true" className="size-4" />
          Datos simulados
        </span>
        <UserMenu />
      </div>
    </div>
  );
}
