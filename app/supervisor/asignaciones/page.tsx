import { ArrowRight, ClipboardCheck } from "lucide-react";
import type { Metadata } from "next";

import { ExamAssignmentManager } from "@/components/admin/exam-assignment-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { assignPractice } from "@/lib/domain/coaching";
import { RUBRIC_BY_ID, weightedScore } from "@/lib/domain/rubric";
import { ADVISORS, advisorShortName } from "@/lib/mock/advisors";
import { PERSONAS } from "@/lib/mock/trainer";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Asignaciones · Supervisor",
};

export default function SupervisorAsignacionesPage() {
  return (
    <RoleGuard permission="view:asignaciones">
      <PageHeader
        eyebrow="Vista Supervisor · Seguimiento"
        title="Asignaciones de Práctica"
        description="Escenarios recomendados automáticamente según la brecha más baja de cada asesor."
        meta={<Badge tone="note">Priorización por brecha</Badge>}
      />

      <Card
        eyebrow="Plan de entrenamiento"
        title="Prácticas asignadas al equipo"
        action={<ClipboardCheck aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[640px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Asesor</th>
                <th className={cn(TABLE.th, TABLE.num)}>Promedio actual</th>
                <th className={TABLE.th}>Criterio a reforzar</th>
                <th className={TABLE.th}>Escenario asignado</th>
                <th className={TABLE.th}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {ADVISORS.map((advisor) => {
                const assignment = assignPractice(advisor.realScores, PERSONAS, 1)[0];
                if (!assignment) return null;
                const criterion = RUBRIC_BY_ID[assignment.criterionId];
                const persona = assignment.persona;
                const avg = weightedScore(advisor.realScores);
                return (
                  <tr key={advisor.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>
                      {advisorShortName(advisor)}
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <ScorePill score={avg} />
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone="orange">{criterion.label}</Badge>
                    </td>
                    <td className={TABLE.td}>{persona.name}</td>
                    <td className={TABLE.td}>
                      <ButtonLink
                        href={`/entrenador/sesion/${persona.id}`}
                        variant="secondary"
                        size="sm"
                        icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                      >
                        Abrir escenario
                      </ButtonLink>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <ExamAssignmentManager className="mt-xl" />
    </RoleGuard>
  );
}
