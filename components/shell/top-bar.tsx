import { CalendarDays, FlaskConical } from "lucide-react";

import { DEMO_TODAY_LABEL } from "@/lib/format";

/**
 * The thin bar above every page: the "datos simulados" notice the whole demo
 * wears, and the fixed demo date (static, so server and client always agree).
 */
export function TopBar() {
  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-end gap-sm px-4xl pt-xl max-[1100px]:px-xl max-[900px]:px-lg">
      <span className="inline-flex items-center gap-2xs text-meta text-ink-muted">
        <CalendarDays aria-hidden="true" className="size-4" />
        {DEMO_TODAY_LABEL}
      </span>
      <span className="inline-flex items-center gap-2xs rounded-pill border border-tint-note-line bg-tint-note-bg px-md py-3xs text-meta font-medium text-tint-note-ink">
        <FlaskConical aria-hidden="true" className="size-4" />
        Datos simulados
      </span>
    </div>
  );
}
