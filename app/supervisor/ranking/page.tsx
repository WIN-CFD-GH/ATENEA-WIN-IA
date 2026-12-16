import { Medal, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { RoleGuard } from "@/components/auth/role-guard";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { TABLE } from "@/components/ui/table";
import { weightedScore } from "@/lib/domain/rubric";
import { formatPercent } from "@/lib/format";
import { formatAdvisorShortName, loadSupervisorTeamData } from "@/lib/supervisor/team-data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ranking · Supervisor",
};

export default async function SupervisorRankingPage() {
  const data = await loadSupervisorTeamData();
  const leaderboard = [...data.advisors].sort((a, b) => {
    const scoreA = a.callsAnalyzed > 0 ? weightedScore(a.realScores) : weightedScore(a.practiceScores);
    const scoreB = b.callsAnalyzed > 0 ? weightedScore(b.realScores) : weightedScore(b.practiceScores);
    return scoreB - scoreA || b.practiceSessions - a.practiceSessions;
  });

  return (
    <RoleGuard permission="view:ranking">
      <PageHeader
        eyebrow={`Vista Supervisor · ${data.scopeLabel}`}
        title="Ranking del Equipo"
        description="Posicionamiento por puntaje ponderado, tasa de resolución y evolución en prácticas."
        meta={<Badge tone="note">Top {leaderboard.length}</Badge>}
      />

      {leaderboard.length === 0 ? (
        <Card
          eyebrow="Leaderboard"
          title="Sin asesores para mostrar"
          description="No existen asesores activos vinculados a tu equipo o academias habilitadas."
          action={<Trophy aria-hidden="true" className="size-5 text-win-orange-deep" />}
        >
          <p className="text-meta text-ink-muted">
            El ranking se generará automáticamente cuando los asesores de tu equipo registren sesiones de práctica.
          </p>
        </Card>
      ) : (
        <Card
          eyebrow="Leaderboard"
          title="Tabla de posiciones"
          action={<Trophy aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[560px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>#</th>
                  <th className={TABLE.th}>Asesor</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Rúbrica real</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Práctica</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Resolución</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Tendencia</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((advisor, idx) => {
                  const real = advisor.callsAnalyzed > 0 ? weightedScore(advisor.realScores) : null;
                  const practice = advisor.practiceSessions > 0 ? weightedScore(advisor.practiceScores) : null;
                  const practicePoints = advisor.trend.flatMap((t) => (t.practice !== null ? [t.practice] : []));
                  const first = practicePoints[0] ?? practice ?? 0;
                  const last = practicePoints[practicePoints.length - 1] ?? practice ?? 0;
                  const delta = practicePoints.length >= 2 ? last - first : 0;
                  return (
                    <tr key={advisor.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-semibold text-ink")}>
                        {idx === 0 ? (
                          <span className="inline-flex items-center gap-2xs text-win-orange-deep">
                            <Medal aria-hidden="true" className="size-4" />1
                          </span>
                        ) : (
                          idx + 1
                        )}
                      </td>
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
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {advisor.practiceSessions > 0 ? formatPercent(advisor.conversion, 0) : "—"}
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {practicePoints.length >= 2 ? (
                          <span
                            className={cn(
                              "inline-flex items-center gap-3xs text-meta font-medium",
                              delta >= 0 ? "text-ok-ink" : "text-warn-ink",
                            )}
                          >
                            {delta >= 0 ? (
                              <TrendingUp aria-hidden="true" className="size-3.5" />
                            ) : (
                              <TrendingDown aria-hidden="true" className="size-3.5" />
                            )}
                            {delta >= 0 ? `+${delta}` : delta} pts
                          </span>
                        ) : (
                          <span className="text-ink-muted">—</span>
                        )}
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
