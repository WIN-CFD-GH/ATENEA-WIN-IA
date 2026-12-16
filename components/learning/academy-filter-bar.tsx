"use client";

import { useState } from "react";

import { useRole } from "@/components/auth/role-context";
import { Badge } from "@/components/ui/badge";
import { fromDbAcademySlug } from "@/lib/admin/users-types";
import type { AcademySlug } from "@/lib/domain/academies";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { cn } from "@/lib/utils";

export function useAcademyFilter() {
  const { role, academiaPrincipal, academiasHabilitadas } = useRole();
  const primaryAcademy: AcademySlug = fromDbAcademySlug(academiaPrincipal);
  const enabledAcademies: AcademySlug[] = academiasHabilitadas.map(fromDbAcademySlug);
  const [selected, setSelected] = useState<AcademySlug | "all" | null>(null);

  const effectiveFilter: AcademySlug | "all" =
    role === "administrador"
      ? selected ?? "all"
      : enabledAcademies.length <= 1
        ? primaryAcademy
        : selected !== null && (selected === "all" || enabledAcademies.includes(selected))
          ? selected
          : "all";

  function matchesAcademy(academy: AcademySlug): boolean {
    if (role !== "administrador" && !enabledAcademies.includes(academy)) return false;
    if (effectiveFilter === "all") return true;
    return academy === effectiveFilter;
  }

  return {
    role,
    primaryAcademy,
    enabledAcademies,
    selected: effectiveFilter,
    setSelected,
    matchesAcademy,
  };
}

export function AcademyFilterBar({
  selected,
  onSelect,
  enabledAcademies,
  showAllOption,
}: {
  selected: AcademySlug | "all";
  onSelect: (value: AcademySlug | "all") => void;
  enabledAcademies: readonly AcademySlug[];
  showAllOption: boolean;
}) {
  if (!showAllOption && enabledAcademies.length <= 1) {
    const only = enabledAcademies[0] ?? "comercial";
    return (
      <div className="flex items-center gap-xs">
        <span className="text-meta text-ink-muted">Academia activa:</span>
        <Badge tone="orange">{ACADEMY_LABEL_BY_ID[only]}</Badge>
      </div>
    );
  }

  return (
    <div role="group" aria-label="Filtrar por academia" className="flex flex-wrap items-center gap-2xs">
      {showAllOption ? (
        <button
          type="button"
          onClick={() => onSelect("all")}
          className={cn(
            "rounded-pill px-sm py-2xs text-meta font-medium cursor-pointer",
            selected === "all" ? "bg-win-black text-white" : "bg-surface-muted text-ink-muted hover:text-ink",
          )}
        >
          Todas
        </button>
      ) : null}
      {enabledAcademies.map((ac) => (
        <button
          key={ac}
          type="button"
          onClick={() => onSelect(ac)}
          className={cn(
            "rounded-pill px-sm py-2xs text-meta font-medium cursor-pointer",
            selected === ac ? "bg-win-orange text-white" : "bg-surface-muted text-ink-muted hover:text-ink",
          )}
        >
          {ACADEMY_LABEL_BY_ID[ac]}
        </button>
      ))}
    </div>
  );
}
