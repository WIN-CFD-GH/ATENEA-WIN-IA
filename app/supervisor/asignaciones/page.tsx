import type { Metadata } from "next";

import { ExamAssignmentManager } from "@/components/admin/exam-assignment-manager";
import { RoleGuard } from "@/components/auth/role-guard";
import {
  AsignacionesTable,
  type AssignmentRow,
} from "@/components/supervisor/asignaciones-table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { assignPractice } from "@/lib/domain/coaching";
import { RUBRIC_BY_ID, weightedScore } from "@/lib/domain/rubric";
import { ADVISORS, advisorShortName } from "@/lib/mock/advisors";
import { PERSONAS } from "@/lib/mock/trainer";

export const metadata: Metadata = {
  title: "Asignaciones · Supervisor",
};

export default function SupervisorAsignacionesPage() {
  const rows: AssignmentRow[] = [];
  for (const advisor of ADVISORS) {
    const assignment = assignPractice(advisor.realScores, PERSONAS, 1)[0];
    if (!assignment) continue;
    const criterion = RUBRIC_BY_ID[assignment.criterionId];
    rows.push({
      advisorId: advisor.id,
      advisorName: advisorShortName(advisor),
      avg: weightedScore(advisor.realScores),
      criterionId: assignment.criterionId,
      criterionLabel: criterion.label,
      personaId: assignment.persona.id,
      personaName: assignment.persona.name,
    });
  }

  return (
    <RoleGuard permission="view:asignaciones">
      <PageHeader
        eyebrow="Vista Supervisor · Seguimiento"
        title="Asignaciones de Práctica"
        description="Escenarios recomendados automáticamente según la brecha más baja de cada asesor."
        meta={<Badge tone="note">Priorización por brecha</Badge>}
      />

      <AsignacionesTable rows={rows} />

      <ExamAssignmentManager className="mt-xl" />
    </RoleGuard>
  );
}
