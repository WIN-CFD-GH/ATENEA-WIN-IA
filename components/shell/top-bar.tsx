import { CalendarDays, FlaskConical } from "lucide-react";

import { RoleSwitcher } from "@/components/auth/role-switcher";
import { CurrentDate } from "@/components/shell/current-date";

/**
 * Barra superior de cada página: selector temporal de perfil (RFC-0019),
 * fecha y hora local del sistema (RFC-0021) y aviso de datos simulados.
 */
export function TopBar() {
  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-sm px-4xl pt-xl max-[1100px]:px-xl max-[900px]:px-lg">
      <RoleSwitcher />

      <div className="flex flex-wrap items-center gap-sm">
        <span className="inline-flex items-center gap-2xs text-meta text-ink-muted">
          <CalendarDays aria-hidden="true" className="size-4" />
          <CurrentDate />
        </span>
        <span className="inline-flex items-center gap-2xs rounded-pill border border-tint-note-line bg-tint-note-bg px-md py-3xs text-meta font-medium text-tint-note-ink">
          <FlaskConical aria-hidden="true" className="size-4" />
          Datos simulados
        </span>
      </div>
    </div>
  );
}
