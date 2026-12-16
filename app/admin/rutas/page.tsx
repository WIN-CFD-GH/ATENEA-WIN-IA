import type { Metadata } from "next";

import { LearningPathsManager } from "@/components/admin/learning-paths-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administración de Rutas · Administrador",
};

export default function AdminRutasPage() {
  return (
    <RoleGuard permission="view:admin-rutas">
      <PageHeader
        eyebrow="Vista Administrador · Prioridad 3"
        title="Administración de Rutas de Aprendizaje"
        description="Consulta el catálogo oficial, asigna rutas por asesor o por academia y monitorea el progreso real persistido en Supabase."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <LearningPathsManager />
    </RoleGuard>
  );
}
