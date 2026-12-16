"use client";

import { Drama } from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { ScenarioSelector, type SimulationScenarioItem } from "@/components/trainer/scenario-selector";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function MisPracticasView({
  commercialScenarios,
  atcScenarios,
}: {
  commercialScenarios: readonly SimulationScenarioItem[];
  atcScenarios: readonly SimulationScenarioItem[];
}) {
  const filter = useAcademyFilter();
  const showCommercial = filter.matchesAcademy("comercial");
  const showAtc = filter.matchesAcademy("atc");
  const primaryHref = filter.primaryAcademy === "atc" ? "/entrenador-atc" : "/entrenador";
  const primaryLabel = filter.primaryAcademy === "atc" ? "Ver todos en ATC" : "Ver todos en Comercial";

  return (
    <RoleGuard permission="view:mis-practicas">
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Prácticas"
        description="Elige el escenario disponible de tu academia para practicar."
        meta={<Badge tone="ready">Solo capacitación</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
            <ButtonLink href={primaryHref} icon={<Drama aria-hidden="true" className="size-4" />}>
              {primaryLabel}
            </ButtonLink>
          </div>
        }
      />

      <div className="flex flex-col gap-2xl">
        {showCommercial ? (
          <ScenarioSelector
            eyebrow="Academia Comercial"
            title="Escenarios Comerciales recomendados"
            description="Elige un caso de venta para entrenar manejo de objeciones, oferta y cierre."
            scenarios={commercialScenarios}
          />
        ) : null}

        {showAtc ? (
          <ScenarioSelector
            eyebrow="Academia ATC"
            title="Escenarios ATC recomendados"
            description="Elige un caso de atención al cliente para entrenar validación, empatía y solución."
            scenarios={atcScenarios}
          />
        ) : null}
      </div>
    </RoleGuard>
  );
}
