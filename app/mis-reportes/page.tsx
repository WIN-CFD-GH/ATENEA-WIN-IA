"use client";

import { FileBarChart2 } from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { ATC_RUBRIC, atcWeightedScore, toAtcScoreMap } from "@/lib/domain/atc-rubric";
import { RUBRIC, weightedScore } from "@/lib/domain/rubric";
import { ADVISORS } from "@/lib/mock/advisors";
import { ATC_PRACTICE_SESSIONS } from "@/lib/mock/atc-trainer";
import { cn } from "@/lib/utils";

export default function MisReportesPage() {
  const filter = useAcademyFilter();
  const advisor = ADVISORS[0];
  const showCommercial = filter.matchesAcademy("comercial");
  const showAtc = filter.matchesAcademy("atc");

  const commercialTotal = advisor ? weightedScore(advisor.practiceScores) : 0;
  const atcSession = ATC_PRACTICE_SESSIONS[0];
  const atcScoreMap = atcSession ? toAtcScoreMap(atcSession.evaluation) : null;
  const atcTotal = atcSession ? atcWeightedScore(atcSession.evaluation) : 0;

  return (
    <RoleGuard permission="view:mis-reportes">
      <PageHeader
        eyebrow="Mi Capacitación · Asesor"
        title="Mis Reportes"
        description="Resultados de tus prácticas recientes y desglose por criterio según tu academia."
        meta={<Badge tone="ready">{ADVISORS[0]?.name ?? "Asesor"}</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
            <ButtonLink href="/mis-practicas" variant="secondary" size="sm">
              Nueva práctica
            </ButtonLink>
          </div>
        }
      />

      <section aria-label="Resumen de reportes" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard
          emphasis="hero"
          label="Promedio en práctica"
          value={`${showAtc && !showCommercial ? atcTotal : commercialTotal}/100`}
          detail={showAtc && !showCommercial ? "Academia ATC" : `Academia ${ACADEMY_LABEL_BY_ID[filter.primaryAcademy]}`}
        />
        <StatCard
          label="Sesiones completadas"
          value={`${showAtc && !showCommercial ? ATC_PRACTICE_SESSIONS.length : advisor?.practiceSessions ?? 0}`}
          detail="Filtrado por academia"
        />
        <StatCard label="Meta recomendada" value="85/100" detail="Para optar por certificación" />
      </section>

      {showCommercial ? (
        <Card
          className="mt-xl"
          eyebrow="Academia Comercial"
          title="Resultado por criterio en práctica Comercial"
          action={<FileBarChart2 aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[480px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Criterio</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Mi puntaje en práctica</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {RUBRIC.map((criterion) => {
                  const score = advisor?.practiceScores[criterion.id] ?? 0;
                  return (
                    <tr key={criterion.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{criterion.label}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <ScorePill score={score} />
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={score >= 80 ? "ready" : score >= 65 ? "note" : "orange"}>
                          {score >= 80 ? "Consolidado" : score >= 65 ? "En progreso" : "Reforzar"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {showAtc && atcSession ? (
        <Card
          className="mt-xl"
          eyebrow="Academia ATC"
          title="Resultado por criterio en práctica ATC"
          action={<FileBarChart2 aria-hidden="true" className="size-5 text-win-orange-deep" />}
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[480px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Criterio ATC</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Mi puntaje en práctica</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {ATC_RUBRIC.map((criterion) => {
                  const score = atcScoreMap?.[criterion.id] ?? 0;
                  return (
                    <tr key={criterion.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{criterion.label}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <ScorePill score={score} />
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={score >= 80 ? "ready" : score >= 65 ? "note" : "orange"}>
                          {score >= 80 ? "Consolidado" : score >= 65 ? "En progreso" : "Reforzar"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </RoleGuard>
  );
}
