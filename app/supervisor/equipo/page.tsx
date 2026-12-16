import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { RoleGuard } from "@/components/auth/role-guard";
import { SkillHeatmap } from "@/components/coaching/skill-heatmap";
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
  title: "Equipo · Supervisor",
};

export default async function SupervisorEquipoPage() {
  const data = await loadSupervisorTeamData();
  const team = [...data.advisors].sort((a, b) => {
    const scoreA = a.callsAnalyzed > 0 ? weightedScore(a.realScores) : weightedScore(a.practiceScores);
    const scoreB = b.callsAnalyzed > 0 ? weightedScore(b.realScores) : weightedScore(b.practiceScores);
    return scoreB - scoreA;
  });

  return (
    <RoleGuard permission="view:equipo">
      <PageHeader
        eyebrow={`Vista Supervisor · ${data.scopeLabel}`}
        title="Equipo de Asesores"
        description="Resultados individuales, brechas detectadas, prácticas realizadas y evolución por asesor."
        meta={<Badge tone="note">{team.length} asesores</Badge>}
        actions={
          <ButtonLink href="/coaching" variant="secondary" size="sm">
            Ir a Coaching completo
          </ButtonLink>
        }
      />

      {team.length === 0 ? (
        <Card
          eyebrow="Sin asesores asignados"
          title="No hay asesores en tu alcance actual"
          description="Aún no existen asesores activos vinculados a tu equipo o academias habilitadas."
        >
          <p className="text-meta text-ink-muted">
            Cuando un administrador asigne asesores a tu equipo o supervisión, aparecerán aquí automáticamente.
          </p>
        </Card>
      ) : (
        <>
          <Card
            eyebrow="Mapa de habilidades"
            title="Asesores × criterios de evaluación"
            description="Haz clic en un asesor para revisar su detalle individual y evolución."
          >
            <SkillHeatmap advisors={team} />
          </Card>

          <Card className="mt-xl" eyebrow="Detalle por asesor" title="Resultados y brecha prioritaria" flush>
            <div className={TABLE.wrap}>
              <table className={cn(TABLE.table, "min-w-[640px]")}>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th className={TABLE.th}>Asesor</th>
                    <th className={cn(TABLE.th, TABLE.num)}>Real</th>
                    <th className={cn(TABLE.th, TABLE.num)}>Práctica</th>
                    <th className={cn(TABLE.th, TABLE.num)}>Sesiones</th>
                    <th className={TABLE.th}>Brecha principal</th>
                    <th className={TABLE.th}>Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {team.map((advisor) => {
                    const real = advisor.callsAnalyzed > 0 ? weightedScore(advisor.realScores) : null;
                    const practice = advisor.practiceSessions > 0 ? weightedScore(advisor.practiceScores) : null;
                    const basisScores = advisor.callsAnalyzed > 0 ? advisor.realScores : advisor.practiceScores;
                    const assignment =
                      advisor.callsAnalyzed > 0 || advisor.practiceSessions > 0
                        ? assignPractice(basisScores, PERSONAS, 1)[0]
                        : undefined;
                    const gap = assignment ? RUBRIC_BY_ID[assignment.criterionId] : null;
                    return (
                      <tr key={advisor.id} className={TABLE.row}>
                        <td className={cn(TABLE.td, "font-medium text-ink")}>
                          <Link href={`/coaching/${advisor.id}`} className="hover:text-win-orange-deep">
                            {formatAdvisorShortName(advisor)}
                          </Link>
                          <span className="block text-micro text-ink-muted">{advisor.teamName}</span>
                        </td>
                        <td className={cn(TABLE.td, TABLE.num)}>
                          {real !== null ? <ScorePill score={real} /> : <span className="text-ink-muted">—</span>}
                        </td>
                        <td className={cn(TABLE.td, TABLE.num)}>
                          {practice !== null ? <ScorePill score={practice} /> : <span className="text-ink-muted">—</span>}
                        </td>
                        <td className={cn(TABLE.td, TABLE.num)}>{advisor.practiceSessions}</td>
                        <td className={TABLE.td}>
                          <Badge tone="orange">{gap?.shortLabel ?? "Sin sesiones"}</Badge>
                        </td>
                        <td className={TABLE.td}>
                          <ButtonLink
                            href={`/coaching/${advisor.id}`}
                            variant="secondary"
                            size="sm"
                            icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                          >
                            Ver evolución
                          </ButtonLink>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </RoleGuard>
  );
}
