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
import { ADVISORS, advisorShortName } from "@/lib/mock/advisors";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Ranking · Supervisor",
};

export default function SupervisorRankingPage() {
  const leaderboard = [...ADVISORS].sort(
    (a, b) => weightedScore(b.realScores) - weightedScore(a.realScores),
  );

  return (
    <RoleGuard permission="view:ranking">
      <PageHeader
        eyebrow="Vista Supervisor · Seguimiento"
        title="Ranking del Equipo"
        description="Posicionamiento por puntaje ponderado, conversión y evolución frente al período anterior."
        meta={<Badge tone="note">Top {leaderboard.length}</Badge>}
      />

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
                <th className={cn(TABLE.th, TABLE.num)}>Conversión</th>
                <th className={cn(TABLE.th, TABLE.num)}>Tendencia</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((advisor, idx) => {
                const real = weightedScore(advisor.realScores);
                const practice = weightedScore(advisor.practiceScores);
                const first = advisor.trend[0]?.real ?? real;
                const last = advisor.trend[advisor.trend.length - 1]?.real ?? real;
                const delta = last - first;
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
                        {advisorShortName(advisor)}
                      </Link>
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <ScorePill score={real} />
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <ScorePill score={practice} />
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      {formatPercent(advisor.conversion, 0)}
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </RoleGuard>
  );
}
