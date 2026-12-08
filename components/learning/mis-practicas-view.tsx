"use client";

import { Drama } from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import {
  AcademyFilter,
  useAccessibleAcademies,
} from "@/components/shared/academy-filter";
import {
  ScenarioSelector,
  type SimulationScenarioItem,
} from "@/components/trainer/scenario-selector";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { ACADEMY_LABELS, getAcademyRoute } from "@/lib/auth/academies";

export function MisPracticasView({
  commercialScenarios,
  atcScenarios,
}: {
  commercialScenarios: readonly SimulationScenarioItem[];
  atcScenarios: readonly SimulationScenarioItem[];
}) {
  const { academiaPrincipal } = useRole();
  const {
    accessibleAcademies,
    selectedAcademy,
    setSelectedAcademy,
    matchesAcademy,
  } = useAccessibleAcademies(["comercial", "atc"]);

  const primaryAcademy = accessibleAcademies.includes(academiaPrincipal)
    ? academiaPrincipal
    : (accessibleAcademies[0] ?? "atc");
  const primaryHref = getAcademyRoute(primaryAcademy);
  const primaryLabel = ACADEMY_LABELS[primaryAcademy];

  return (
    <>
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Prácticas"
        description="Elige el escenario de tu academia habilitada que deseas practicar."
        meta={<Badge tone="ready">Solo capacitación</Badge>}
        actions={
          <ButtonLink href={primaryHref} icon={<Drama aria-hidden="true" className="size-4" />}>
            Ver todos en {primaryLabel}
          </ButtonLink>
        }
      />

      <AcademyFilter
        academies={accessibleAcademies}
        value={selectedAcademy}
        onChange={setSelectedAcademy}
        className="mb-lg"
      />

      <div className="flex flex-col gap-2xl">
        {matchesAcademy("comercial") ? (
          <ScenarioSelector
            academy="comercial"
            eyebrow="Academia Comercial"
            title="Escenarios Comerciales recomendados"
            description="Elige un caso de venta para entrenar manejo de objeciones, oferta y cierre."
            scenarios={commercialScenarios}
          />
        ) : null}

        {matchesAcademy("atc") ? (
          <ScenarioSelector
            academy="atc"
            eyebrow="Academia ATC"
            title="Escenarios ATC recomendados"
            description="Elige un caso de atención al cliente para entrenar validación, empatía y solución."
            scenarios={atcScenarios}
          />
        ) : null}
      </div>
    </>
  );
}
