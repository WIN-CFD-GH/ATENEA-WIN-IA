import Link from "next/link";
import { Award } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { CertificationsManager } from "@/components/admin/certifications-manager";
import { PageHeader } from "@/components/ui/page-header";

export const dynamic = "force-dynamic";

export default function AdminCertificacionesPage() {
  return (
    <RoleGuard permission="view:admin-certificaciones">
      <PageHeader
        eyebrow="Administración · Prioridad 4"
        title="Gestión de Certificaciones"
        description="Configuración de reglas oficiales por academia, emisión automática con identidad histórica real, historial de auditoría y anulación documentada."
        meta={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-sm py-1 text-xs font-medium text-ink-muted">
            <Award aria-hidden="true" className="size-3.5 text-win-orange" />
            Calificaciones históricas protegidas
          </span>
        }
        actions={
          <Link
            href="/admin/rutas"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-surface-white px-md py-2 text-sm font-medium text-ink transition hover:border-win-orange hover:text-win-orange"
          >
            Ir a Rutas de Aprendizaje
          </Link>
        }
      />

      <CertificationsManager />
    </RoleGuard>
  );
}
