import { ArrowRight, Drama, Medal, TrendingDown, TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BarList } from "@/components/charts/bar-list";
import { LineChart } from "@/components/charts/line-chart";
import { SkillHeatmap } from "@/components/coaching/skill-heatmap";
import { SameRubricChip, ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { OBJECTION_LABELS } from "@/lib/domain/calls";
import { assignPractice } from "@/lib/domain/coaching";
import { RUBRIC_BY_ID, weightedScore } from "@/lib/domain/rubric";
import { formatNumber, formatPercent } from "@/lib/format";
import { PERSONAS } from "@/lib/mock/trainer";
import { loadCallInsights } from "@/lib/supabase/call-insights";
import { formatAdvisorShortName, loadSupervisorTeamData } from "@/lib/supervisor/team-data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Coaching · Supervisor" };

/** Which persona trains each frequent objection. */
const OBJECTION_PERSONA: Record<string, string> = {
  price: "per-precio",
  "think-about-it": "per-indeciso",
  competitor: "per-competencia",
  installation: "per-generado-2304",
  coverage: "per-remoto",
  contract: "per-competencia",
};

export default async function CoachingPage() {
  const [data, callInsights] = await Promise.all([
    loadSupervisorTeamData(),
    loadCallInsights(),
  ]);

  const advisors = data.advisors;
  const leaderboard = [...advisors].sort((a, b) => {
    const scoreA = a.callsAnalyzed > 0 ? weightedScore(a.realScores) : weightedScore(a.practiceScores);
    const scoreB = b.callsAnalyzed > 0 ? weightedScore(b.realScores) : weightedScore(b.practiceScores);
    return scoreB - scoreA || b.practiceSessions - a.practiceSessions;
  });

  const weeks = data.weeklyTrend.map((point) => point.week);
  const realSeries = data.weeklyTrend.map((point) => (data.teamRealAverage !== null ? point.real : null));
  const practiceSeries = data.weeklyTrend.map((point) => point.practice);
  const advisorsWithPractice = advisors.filter((a) => a.practiceSessions > 0).length;
  const topObjections = callInsights.sales.objections.slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow={`Coaching · ${data.scopeLabel}`}
        title="Equipo comercial"
        description="Las mismas habilidades medidas en llamadas reales y en práctica. El supervisor ve dónde está cada brecha y la práctica se asigna según resultados."
        meta={<SameRubricChip />}
      />

      <section aria-label="Resumen del equipo" className="grid grid-cols-4 gap-md max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard
          emphasis="hero"
          label="Promedio en llamadas reales"
          value={data.teamRealAverage !== null ? `${data.teamRealAverage}/100` : "—"}
          detail={`${advisors.length} asesores en alcance`}
        />
        <StatCard
          label="Promedio en práctica"
          value={data.teamPracticeAverage !== null ? `${data.teamPracticeAverage}/100` : "—"}
          detail="Misma rúbrica, mismo evaluador"
        />
        <StatCard
          label="Sesiones de práctica"
          value={formatNumber(data.totalPracticeSessions)}
          detail="Registradas en Supabase"
        />
        <StatCard
          label="Asesores con práctica"
          value={`${advisorsWithPractice}/${advisors.length}`}
          detail={data.scopeLabel}
        />
      </section>

      {advisors.length === 0 ? (
        <Card
          className="mt-xl"
          eyebrow="Sin asesores asignados"
          title="No hay asesores en tu alcance actual"
          description="Aún no existen asesores activos vinculados a tu equipo o academias habilitadas."
        >
          <p className="text-meta text-ink-muted">
            Cuando un administrador asigne asesores a tu equipo o supervisión, sus métricas y sesiones aparecerán aquí.
          </p>
        </Card>
      ) : (
        <>
          <Card
            className="mt-xl"
            eyebrow="Mapa de habilidades"
            title="Asesores × criterios de la rúbrica"
            description="Puntaje promedio por criterio. Clic en un asesor para ver su detalle."
          >
            <SkillHeatmap advisors={leaderboard} />
          </Card>

          <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
            <Card eyebrow="Ranking" title="Leaderboard" flush>
              <div className={TABLE.wrap}>
                <table className={cn(TABLE.table, "min-w-[560px]")}>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th className={TABLE.th}>#</th>
                      <th className={TABLE.th}>Asesor</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Práctica</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Sesiones</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Resolución</th>
                      <th className={cn(TABLE.th, TABLE.num)}>Tendencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((advisor, index) => {
                      const practiceScore =
                        advisor.practiceSessions > 0 ? weightedScore(advisor.practiceScores) : null;
                      const practicePoints = advisor.trend.flatMap((t) =>
                        t.practice !== null ? [t.practice] : [],
                      );
                      const first = practicePoints[0] ?? 0;
                      const last = practicePoints[practicePoints.length - 1] ?? 0;
                      const change = practicePoints.length >= 2 ? last - first : 0;
                      return (
                        <tr key={advisor.id} className={TABLE.row}>
                          <td className={cn(TABLE.td, "tabular-nums text-ink-muted")}>
                            {index < 3 ? (
                              <Medal aria-label={`Puesto ${index + 1}`} className="size-4 text-win-yellow" />
                            ) : (
                              index + 1
                            )}
                          </td>
                          <td className={TABLE.td}>
                            <Link href={`/coaching/${advisor.id}`} className="block">
                              {formatAdvisorShortName(advisor)}
                            </Link>
                            <span className="block text-micro text-ink-muted">{advisor.teamName}</span>
                          </td>
                          <td className={cn(TABLE.td, TABLE.num)}>
                            {practiceScore !== null ? (
                              <ScorePill score={practiceScore} />
                            ) : (
                              <span className="text-ink-muted">—</span>
                            )}
                          </td>
                          <td className={cn(TABLE.td, TABLE.num)}>{advisor.practiceSessions}</td>
                          <td className={cn(TABLE.td, TABLE.num)}>
                            {advisor.practiceSessions > 0 ? formatPercent(advisor.conversion) : "—"}
                          </td>
                          <td className={cn(TABLE.td, TABLE.num)}>
                            {practicePoints.length >= 2 ? (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-3xs",
                                  change >= 0 ? "text-tint-ready-ink" : "text-tint-failed-ink",
                                )}
                              >
                                {change >= 0 ? (
                                  <TrendingUp aria-hidden="true" className="size-3.5" />
                                ) : (
                                  <TrendingDown aria-hidden="true" className="size-3.5" />
                                )}
                                {change >= 0 ? "+" : "−"}
                                {Math.abs(change)}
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

            <Card
              eyebrow="Tendencia del equipo"
              title="Real vs práctica"
              description="Promedio semanal de la rúbrica en las sesiones registradas."
            >
              {weeks.length === 0 ? (
                <p className="text-meta text-ink-muted">
                  Aún no hay suficientes sesiones de práctica para graficar la tendencia semanal.
                </p>
              ) : (
                <LineChart
                  label="Promedio semanal real vs práctica"
                  xLabels={weeks}
                  min={0}
                  max={100}
                  formatY={(value) => String(Math.round(value))}
                  series={[
                    { key: "real", label: "Llamadas reales", color: "var(--win-orange)", values: realSeries },
                    { key: "practice", label: "Práctica", color: "var(--viz-1)", values: practiceSeries, dashed: true },
                  ]}
                />
              )}
            </Card>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
            <Card
              eyebrow="Llamadas reales"
              title="Objeciones a entrenar"
              description="Las más frecuentes detectadas en llamadas reales, con la persona que las entrena."
            >
              {topObjections.length === 0 ? (
                <p className="text-meta text-ink-muted">
                  Sin objeciones registradas en llamadas reales aún.
                </p>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-sm p-0">
                  {topObjections.map((row, index) => {
                    const persona = PERSONAS.find((item) => item.id === OBJECTION_PERSONA[row.kind]);
                    return (
                      <li key={row.kind} className="flex items-center gap-md rounded-card bg-white p-md shadow-tile">
                        <span className="font-display text-h2 leading-none text-tint-orange-bg-strong">
                          {index + 1}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="text-label font-medium">{OBJECTION_LABELS[row.kind]}</span>
                          <span className="text-micro text-ink-muted">
                            En {formatPercent(row.share, 0)} de las llamadas · conversión{" "}
                            {formatPercent(row.conversionWhenRaised, 0)}
                          </span>
                        </div>
                        {persona === undefined ? null : (
                          <Link
                            href={`/entrenador/sesion/${persona.id}`}
                            className="inline-flex shrink-0 items-center gap-2xs text-meta"
                          >
                            <Drama aria-hidden="true" className="size-4" />
                            {persona.archetype}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            <Card
              eyebrow="Práctica asignada por brecha"
              title="Cada brecha asigna su escenario"
              description="La brecha más baja de cada asesor define la persona recomendada para practicar."
              flush
            >
              <div className={TABLE.wrap}>
                <table className={cn(TABLE.table, "min-w-[560px]")}>
                  <thead>
                    <tr className={TABLE.headRow}>
                      <th className={TABLE.th}>Asesor</th>
                      <th className={TABLE.th}>Brecha</th>
                      <th className={TABLE.th}>
                        <span className="sr-only">Asigna</span>
                      </th>
                      <th className={TABLE.th}>Persona asignada</th>
                    </tr>
                  </thead>
                  <tbody>
                    {advisors.map((advisor) => {
                      const hasScores = advisor.callsAnalyzed > 0 || advisor.practiceSessions > 0;
                      const basisScores =
                        advisor.callsAnalyzed > 0 ? advisor.realScores : advisor.practiceScores;
                      const assignment = assignPractice(basisScores, PERSONAS, 1)[0];
                      if (assignment === undefined) return null;
                      return (
                        <tr key={advisor.id} className={TABLE.row}>
                          <td className={TABLE.td}>
                            <Link href={`/coaching/${advisor.id}`}>{formatAdvisorShortName(advisor)}</Link>
                          </td>
                          <td className={TABLE.td}>
                            <span className="block">
                              {hasScores ? RUBRIC_BY_ID[assignment.criterionId].shortLabel : "Evaluación inicial"}
                            </span>
                            <span className="block text-micro text-ink-muted">
                              {hasScores ? `${basisScores[assignment.criterionId]}/100` : "Sin sesiones"}
                            </span>
                          </td>
                          <td className={cn(TABLE.td, "text-ink-faint")}>
                            <ArrowRight aria-hidden="true" className="size-4" />
                          </td>
                          <td className={TABLE.td}>
                            <Link href={`/entrenador/sesion/${assignment.persona.id}`} className="block">
                              {assignment.persona.name}
                            </Link>
                            <span className="block text-micro text-ink-muted">
                              {assignment.persona.archetype}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-2xl pb-xl">
                <Badge tone="info">Recomendación basada en puntajes reales de Supabase</Badge>
              </div>
            </Card>
          </div>
        </>
      )}

      <Card
        className="mt-xl"
        eyebrow="Desempeño por criterio"
        title="Promedio del equipo en sesiones de práctica"
        description="Distribución real por criterio de la rúbrica sobre las sesiones registradas en Supabase."
      >
        {data.criterionPracticeAverages.length === 0 ? (
          <p className="text-meta text-ink-muted">
            Sin evaluaciones de práctica registradas aún para calcular promedios por criterio.
          </p>
        ) : (
          <BarList
            label="Promedio por criterio"
            max={100}
            items={data.criterionPracticeAverages.map((row) => ({
              key: row.criterionId,
              label: RUBRIC_BY_ID[row.criterionId].label,
              value: row.score,
              valueLabel: `${row.score}/100`,
              color: row.score >= 75 ? "var(--viz-3)" : "var(--viz-4)",
            }))}
          />
        )}
      </Card>
    </>
  );
}
