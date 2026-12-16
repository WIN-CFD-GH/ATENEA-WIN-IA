import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { ExamsManager } from "@/components/admin/exams-manager";
import { PageHeader } from "@/components/ui/page-header";

export const dynamic = "force-dynamic";

export default function AdminEvaluacionesPage() {
  return (
    <RoleGuard permission="view:admin-certificaciones">
      <PageHeader
        eyebrow="Administración · Prioridad 7"
        title="Gestión de Modo Examen y Evaluaciones GPT"
        description="Asigna exámenes oficiales por asesor, academia y escenario; supervisa resultados GPT, incidencias técnicas y autoriza reinicios controlados."
        meta={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-sm py-1 text-xs font-medium text-ink-muted">
            <ClipboardCheck aria-hidden="true" className="size-3.5 text-win-orange" />
            Sin coaching en vivo · Ponderación oficial
          </span>
        }
        actions={
          <Link
            href="/admin/certificaciones"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-surface-white px-md py-2 text-sm font-medium text-ink transition hover:border-win-orange hover:text-win-orange"
          >
            Ir a Certificaciones
          </Link>
        }
      />

      <ExamsManager />
    </RoleGuard>
  );
}
