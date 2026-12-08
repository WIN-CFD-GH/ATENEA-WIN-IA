"use client";

import { Lock } from "lucide-react";
import { useCallback, useMemo, useState, type ReactNode } from "react";

import { useRole } from "@/components/auth/role-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import {
  ACADEMY_LABELS,
  getAcademyRoute,
  type AcademyId,
} from "@/lib/auth/academies";
import { cn } from "@/lib/utils";

export type AcademyFilterValue = "all" | AcademyId;

const DEFAULT_CANDIDATE_ACADEMIES: readonly AcademyId[] = ["comercial", "atc"];

/**
 * Hook para segregar contenido por academias habilitadas del usuario y
 * mantener un filtro local por academia sin exponer academias no autorizadas.
 */
export function useAccessibleAcademies(
  candidateAcademies: readonly AcademyId[] = DEFAULT_CANDIDATE_ACADEMIES,
) {
  const { canAccessAcademy, academiaPrincipal } = useRole();

  const accessibleAcademies = useMemo(() => {
    const allowed = candidateAcademies.filter((academy) => canAccessAcademy(academy));
    if (allowed.length > 0) return allowed;
    return [academiaPrincipal];
  }, [candidateAcademies, canAccessAcademy, academiaPrincipal]);

  const [rawSelected, setRawSelected] = useState<AcademyFilterValue | null>(null);

  const selectedAcademy: AcademyFilterValue = useMemo(() => {
    if (accessibleAcademies.length <= 1) {
      return accessibleAcademies[0] ?? academiaPrincipal;
    }
    if (rawSelected === "all") return "all";
    if (rawSelected && accessibleAcademies.includes(rawSelected)) {
      return rawSelected;
    }
    return "all";
  }, [accessibleAcademies, academiaPrincipal, rawSelected]);

  const setSelectedAcademy = useCallback((next: AcademyFilterValue) => {
    setRawSelected(next);
  }, []);

  const matchesAcademy = useCallback(
    (academy: AcademyId) => {
      if (!accessibleAcademies.includes(academy)) return false;
      if (selectedAcademy === "all") return true;
      return selectedAcademy === academy;
    },
    [accessibleAcademies, selectedAcademy],
  );

  return {
    accessibleAcademies,
    selectedAcademy,
    setSelectedAcademy,
    matchesAcademy,
  };
}

/**
 * Barra de filtro por academia. Muestra opciones solo para las academias
 * habilitadas del usuario; si solo tiene una, muestra su alcance actual.
 */
export function AcademyFilter({
  academies,
  value,
  onChange,
  className,
}: {
  academies: readonly AcademyId[];
  value: AcademyFilterValue;
  onChange: (next: AcademyFilterValue) => void;
  className?: string;
}) {
  if (academies.length <= 1) {
    const onlyAcademy = academies[0];
    if (!onlyAcademy) return null;
    return (
      <div className={cn("flex items-center gap-xs", className)}>
        <span className="text-meta text-ink-muted">Academia asignada:</span>
        <Badge tone="orange">{ACADEMY_LABELS[onlyAcademy]}</Badge>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Filtrar por academia"
      className={cn("flex flex-wrap items-center gap-2xs", className)}
    >
      <span className="mr-2xs text-meta text-ink-muted">Academia:</span>
      <button
        type="button"
        aria-pressed={value === "all"}
        onClick={() => onChange("all")}
        className={cn(
          "rounded-pill border px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
          value === "all"
            ? "border-win-orange bg-win-orange text-white"
            : "border-line bg-white text-ink-muted hover:text-ink",
        )}
      >
        Todas
      </button>
      {academies.map((academy) => {
        const active = value === academy;
        return (
          <button
            key={academy}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(academy)}
            className={cn(
              "rounded-pill border px-md py-3xs text-meta font-medium transition-colors cursor-pointer",
              active
                ? "border-win-orange bg-win-orange text-white"
                : "border-line bg-white text-ink-muted hover:text-ink",
            )}
          >
            {ACADEMY_LABELS[academy]}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Bloquea el acceso visual a rutas o secciones de una academia cuando el usuario
 * no tiene permiso para esa academia.
 */
export function AcademyGate({
  academy,
  children,
}: {
  academy: AcademyId;
  children: ReactNode;
}) {
  const { canAccessAcademy, academiaPrincipal } = useRole();

  if (!canAccessAcademy(academy)) {
    const targetLabel = ACADEMY_LABELS[academy];
    const primaryLabel = ACADEMY_LABELS[academiaPrincipal];
    const fallbackHref = getAcademyRoute(academiaPrincipal);

    return (
      <div className="py-xl">
        <Notice
          tone="note"
          title={`Acceso restringido · Academia ${targetLabel}`}
        >
          <div className="flex flex-col gap-md">
            <p>
              Tu perfil no tiene habilitada la Academia {targetLabel}. Solo puedes acceder a los
              simuladores, reportes y rutas de tu academia asignada ({primaryLabel}).
            </p>
            <div>
              <ButtonLink
                href={fallbackHref}
                variant="secondary"
                size="sm"
                icon={<Lock aria-hidden="true" className="size-3.5" />}
              >
                Ir a Academia {primaryLabel}
              </ButtonLink>
            </div>
          </div>
        </Notice>
      </div>
    );
  }

  return <>{children}</>;
}
