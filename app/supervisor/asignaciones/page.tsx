import { ArrowRight, ClipboardCheck } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { assignPractice } from "@/lib/domain/coaching";
import { RUBRIC_BY_ID, weightedScore } from "@/lib/domain/rubric";
import { PERSONAS } from "@/lib/mock/trainer";
import { formatAdvisorShortName, loadSupervisorTeamData } from "@/lib/supervisor/team-data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Asignaciones · Supervisor",
};

export default async function SupervisorAsignacionesPage() {
  const data = await loadSupervisorTeamData();

  return (
    <RoleGuard permission="view:asignaciones">
      <PageHeader
        eyebrow={`Vista Supervisor · ${data.scopeLabel}`}
        title="Asignaciones de Práctica"
        description="Escenarios recomendados automáticamente según la brecha más baja de cada asesor."
        meta={<Badge tone="note">Priorización por brecha</Badge>}
      />

      {data.advisors.length === 0 ? (
        <Card
          eyebrow="Plan de entrenamiento"
          title="Sin asesores asignados"
          description="No existen asesores activos en tu equipo o academias habilitadas para generar recomendaciones."
          action={<ClipboardCheck aria-hidden="true" className="size-5 text-win-orange-deep" />}
        >
          <p className="text-meta text-ink-muted">
            Cuando tengas asesores asignados, aquí verás el criterio prioritario y escenario recomendado para cada uno.
          </p>
        </Card>
      ) : (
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
                {data.advisors.map((advisor) => {
                  const hasScores = advisor.callsAnalyzed > 0 || advisor.practiceSessions > 0;
                  const basisScores = advisor.callsAnalyzed > 0 ? advisor.realScores : advisor.practiceScores;
                  const assignment = assignPractice(basisScores, PERSONAS, 1)[0];
                  if (!assignment) return null;
                  const criterion = RUBRIC_BY_ID[assignment.criterionId];
                  const persona = assignment.persona;
                  const avg = hasScores ? weightedScore(basisScores) : null;
                  return (
                    <tr key={advisor.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>
                        {formatAdvisorShortName(advisor)}
                        <span className="block text-micro text-ink-muted">{advisor.teamName}</span>
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {avg !== null ? <ScorePill score={avg} /> : <span className="text-ink-muted">Sin sesiones</span>}
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone="orange">{hasScores ? criterion.label : "Evaluación inicial"}</Badge>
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
      )}
    </RoleGuard>
  );
}
