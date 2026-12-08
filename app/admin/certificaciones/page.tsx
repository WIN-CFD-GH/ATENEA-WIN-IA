import { Award } from "lucide-react";
import type { Metadata } from "next";

import { ExamAssignmentManager } from "@/components/admin/exam-assignment-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { ADVISOR_CERTIFICATIONS } from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Administración de Certificaciones · Administrador",
};

export default function AdminCertificacionesPage() {
  return (
    <RoleGuard permission="view:admin-certificaciones">
      <PageHeader
        eyebrow="Vista Administrador · Prioridad 2"
        title="Administración de Certificaciones"
        description="Reglas, niveles y catálogo oficial de certificaciones emitidas en Modo Examen."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <Notice tone="note" title="Configuración base de certificaciones">
        La emisión automática y edición avanzada de vigencias se completará en la fase final de Certificaciones.
      </Notice>

      <Card
        className="mt-xl"
        eyebrow="Catálogo oficial"
        title="Certificaciones definidas"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[580px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Nombre</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Nivel</th>
                <th className={TABLE.th}>Criterio de aprobación</th>
              </tr>
            </thead>
            <tbody>
              {ADVISOR_CERTIFICATIONS.map((cert) => (
                <tr key={cert.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{cert.name}</td>
                  <td className={TABLE.td}>{cert.academyLabel}</td>
                  <td className={TABLE.td}>{cert.level}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>
                    Modo Examen · Nota mínima 85/100
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ExamAssignmentManager className="mt-xl" />
    </RoleGuard>
  );
}
