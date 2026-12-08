import type { Metadata } from "next";

import { PersonaManager } from "@/components/admin/persona-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { getPersonaRepository } from "@/lib/repositories/persona-repository";
import { getScenarioRepository } from "@/lib/repositories/scenario-repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administrador de Personas IA · Administrador",
};

export default async function AdminPersonasIaPage() {
  const [personas, scenarios] = await Promise.all([
    getPersonaRepository().list(),
    getScenarioRepository().list(),
  ]);

  return (
    <RoleGuard permission="view:personas-ia">
      <PageHeader
        eyebrow="Vista Administrador · Prioridad 3B"
        title="Administrador de Personas IA"
        description="Configura perfiles dinámicos reutilizables para Comercial y ATC con escala de hostilidad 1–7, versionado y asociación a escenarios."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <PersonaManager initialPersonas={personas} scenarios={scenarios} />
    </RoleGuard>
  );
}
