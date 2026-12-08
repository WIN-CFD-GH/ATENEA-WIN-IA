import type { Metadata } from "next";

import { ScenarioManager } from "@/components/admin/scenario-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { getPersonaRepository } from "@/lib/repositories/persona-repository";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Constructor de Escenarios · Administrador",
};

export default async function AdminEscenariosPage() {
  const [scenarios, personas] = await Promise.all([
    getScenarioRepository().list(),
    getPersonaRepository().list(),
  ]);

  return (
    <RoleGuard permission="view:escenarios">
      <PageHeader
        eyebrow="Vista Administrador · Prioridad 3C"
        title="Constructor de Escenarios"
        description="Parametriza escenarios completos sin modificar código: objetivo, resultado esperado, hostilidad 1–7, protocolos, rúbricas y Personas IA."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <ScenarioManager initialScenarios={scenarios} availablePersonas={personas} />
    </RoleGuard>
  );
}
