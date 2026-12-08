import { Drama } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { ScenarioSelector } from "@/components/trainer/scenario-selector";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import {
  getAtcSimulationScenarios,
  getCommercialSimulationScenarios,
} from "@/lib/domain/simulation-scenarios";

export const metadata: Metadata = {
  title: "Mis Prácticas",
};

export default function MisPracticasPage() {
  const commercialScenarios = getCommercialSimulationScenarios().slice(0, 3);
  const atcScenarios = getAtcSimulationScenarios().slice(0, 3);

  return (
    <RoleGuard permission="view:mis-practicas">
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Prácticas"
        description="Elige el escenario de Academia Comercial o Academia ATC que deseas practicar."
        meta={<Badge tone="ready">Solo capacitación</Badge>}
        actions={
          <ButtonLink href="/entrenador" icon={<Drama aria-hidden="true" className="size-4" />}>
            Ver todos en Comercial
          </ButtonLink>
        }
      />

      <div className="flex flex-col gap-2xl">
        <ScenarioSelector
          eyebrow="Academia Comercial"
          title="Escenarios Comerciales recomendados"
          description="Elige un caso de venta para entrenar manejo de objeciones, oferta y cierre."
          scenarios={commercialScenarios}
        />

        <ScenarioSelector
          eyebrow="Academia ATC"
          title="Escenarios ATC recomendados"
          description="Elige un caso de atención al cliente para entrenar validación, empatía y solución."
          scenarios={atcScenarios}
        />
      </div>
    </RoleGuard>
  );
}
