import { Check, UserCog, X } from "lucide-react";
import type { Metadata } from "next";

import { AdminUsersTabs } from "@/components/admin/admin-users-tabs";
import { ExamAssignmentManager } from "@/components/admin/exam-assignment-manager";
import { UsersManager } from "@/components/admin/users-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { PERMISSION_MATRIX_ROWS, ROLE_LIST } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Usuarios, Prácticas y Evaluaciones · Administrador",
};

function AccessCell({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span className="inline-flex items-center gap-3xs text-ok-ink font-medium">
      <Check aria-hidden="true" className="size-4" /> Sí
    </span>
  ) : (
    <span className="inline-flex items-center gap-3xs text-ink-muted">
      <X aria-hidden="true" className="size-4" /> No
    </span>
  );
}

export default function AdminUsuariosPage() {
  return (
    <RoleGuard permission="view:usuarios">
      <PageHeader
        eyebrow="Vista Administrador · Administración Integral"
        title="Usuarios, Prácticas y Programación de Exámenes"
        description="Gestión de asesores y supervisores, trazabilidad de prácticas realizadas y programación de evaluaciones en Modo Examen."
        meta={<Badge tone="orange">Modo Administrador</Badge>}
      />

      <AdminUsersTabs
        usersPanel={<UsersManager />}
        examsPanel={<ExamAssignmentManager />}
        permissionsPanel={
          <div className="flex flex-col gap-xl">
            <section aria-label="Roles definidos" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
              {ROLE_LIST.map((role) => (
                <Card
                  key={role.id}
                  eyebrow={`Rol · ${role.id}`}
                  title={role.label}
                  description={role.shortDescription}
                  action={<UserCog aria-hidden="true" className="size-5 text-win-orange-deep" />}
                >
                  <Badge tone={role.badgeTone}>{role.modeLabel}</Badge>
                </Card>
              ))}
            </section>

            <Card
              eyebrow="Control de menús"
              title="Matriz de permisos implementada"
              description="Visibilidad y acceso a módulos según el perfil activo."
              flush
            >
              <div className={TABLE.wrap}>
                <table className={cn(TABLE.table, "min-w-[560px]")}>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th className={TABLE.th}>Menú / Módulo</th>
                      <th className={TABLE.th}>Asesor</th>
                      <th className={TABLE.th}>Supervisor</th>
                      <th className={TABLE.th}>Administrador</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PERMISSION_MATRIX_ROWS.map((row) => (
                      <tr key={row.permission} className={TABLE.row}>
                        <td className={cn(TABLE.td, "font-medium text-ink")}>{row.menu}</td>
                        <td className={TABLE.td}>
                          <AccessCell allowed={row.asesor} />
                        </td>
                        <td className={TABLE.td}>
                          <AccessCell allowed={row.supervisor} />
                        </td>
                        <td className={TABLE.td}>
                          <AccessCell allowed={row.administrador} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        }
      />
    </RoleGuard>
  );
}
