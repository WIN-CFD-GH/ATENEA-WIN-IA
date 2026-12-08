"use client";

import { ShieldCheck, UserCheck, UsersRound } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import { ROLE_LIST, type RoleId } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const ROLE_ICONS: Record<RoleId, typeof UserCheck> = {
  asesor: UserCheck,
  supervisor: UsersRound,
  administrador: ShieldCheck,
};

/**
 * Selector temporal de perfil para pruebas de Prioridad 1 (RFC-0019).
 * Permite alternar entre Modo Asesor, Modo Supervisor y Modo Administrador
 * mientras se implementa la autenticación definitiva.
 */
export function RoleSwitcher() {
  const { role, setRole } = useRole();

  return (
    <div
      role="group"
      aria-label="Selector temporal de perfil"
      className="inline-flex flex-wrap items-center gap-3xs rounded-pill border border-line bg-surface p-3xs shadow-sm"
    >
      <span className="px-sm text-meta font-medium text-ink-muted max-[640px]:hidden">
        Perfil:
      </span>
      {ROLE_LIST.map((item) => {
        const Icon = ROLE_ICONS[item.id];
        const active = role === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => setRole(item.id)}
            className={cn(
              "inline-flex items-center gap-2xs rounded-pill px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
              active
                ? "bg-win-orange text-white shadow-xs"
                : "text-ink-muted hover:bg-tint-neutral-bg hover:text-ink",
            )}
          >
            <Icon aria-hidden="true" className="size-3.5" />
            <span>{item.modeLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
