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
import { ADVISORS, advisorShortName } from "@/lib/mock/advisors";
import { CALIBRATION } from "@/lib/mock/coaching";
import { OBJECTIONS } from "@/lib/mock/insights";
import { PERSONAS } from "@/lib/mock/trainer";
import { teamPracticeSessions, teamRealAverage } from "@/lib/queries";
import { cn } from "@/lib/utils";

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

export default function CoachingPage() {
  const leaderboard = [...ADVISORS].sort((a, b) => weightedScore(b.realScores) - weightedScore(a.realScores));
  const weeks = ADVISORS[0]?.trend.map((point) => point.week) ?? [];
  const realSeries = weeks.map((_, index) =>
    Math.round(ADVISORS.reduce((sum, advisor) => sum + (advisor.trend[index]?.real ?? 0), 0) / ADVISORS.length),
  );
  // Practice vs real is compared within the advisors who practised that week,
  // then laid over the team's real average, so the line is not skewed by who practised.
  const practiceSeries = weeks.map((_, index) => {
    const deltas = ADVISORS.flatMap((advisor) => {
      const point = advisor.trend[index];
      return point === undefined || point.practice === null ? [] : [point.practice - point.real];
    });
    if (deltas.length === 0) return null;
    return Math.round((realSeries[index] ?? 0) + deltas.reduce((sum, value) => sum + value, 0) / deltas.length);
  });
  const practiceAverage = Math.round(ADVISORS.reduce((sum, advisor) => sum + weightedScore(advisor.practiceScores), 0) / ADVISORS.length);
  const topObjections = OBJECTIONS.slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Coaching · Vista supervisor"
        title="Equipo comercial"
        description="Las mismas siete habilidades, medidas en llamadas reales y en práctica. El supervisor ve dónde está cada brecha y la práctica se asigna sola."
        meta={<SameRubricChip />}
      />

      <section aria-label="Resumen del equipo" className="grid grid-cols-4 gap-md max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard emphasis="hero" label="Promedio en llamadas reales" value={`${teamRealAverage()}/100`} detail={`${ADVISORS.length} asesores, últimos 30 días`} />
        <StatCard label="Promedio en práctica" value={`${practiceAverage}/100`} detail="Misma rúbrica, mismo evaluador" />
        <StatCard label="Sesiones de práctica" value={formatNumber(teamPracticeSessions())} detail="Últimos 30 días" />
        <StatCard
          label="Calibración vs supervisores"
          value={formatPercent(CALIBRATION.overall, 0)}
          detail={`Acuerdo ±10 pts en ${CALIBRATION.sample} llamadas doble-evaluadas`}
        />
      </section>

      <Card className="mt-xl" eyebrow="Mapa de habilidades" title="Asesores × criterios de la rúbrica" description="Puntaje promedio en llamadas reales. Clic en un asesor para ver su detalle.">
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
                  <th className={cn(TABLE.th, TABLE.num)}>Rúbrica</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Conversión</th>
                  <th className={cn(TABLE.th, TABLE.num)}>% ventas de valor</th>
                  <th className={cn(TABLE.th, TABLE.num)}>8 semanas</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((advisor, index) => {
                  const first = advisor.trend[0]?.real ?? 0;
                  const last = advisor.trend[advisor.trend.length - 1]?.real ?? 0;
                  const change = last - first;
                  return (
                    <tr key={advisor.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "tabular-nums text-ink-muted")}>
                        {index < 3 ? <Medal aria-label={`Puesto ${index + 1}`} className="size-4 text-win-yellow" /> : index + 1}
                      </td>
                      <td className={TABLE.td}>
                        <Link href={`/coaching/${advisor.id}`} className="block">
                          {advisorShortName(advisor)}
                        </Link>
                        <span className="block text-micro text-ink-muted">{advisor.team}</span>
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <ScorePill score={weightedScore(advisor.realScores)} />
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>{formatPercent(advisor.conversion)}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>{formatPercent(advisor.valuableSalesShare, 0)}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        <span className={cn("inline-flex items-center gap-3xs", change >= 0 ? "text-tint-ready-ink" : "text-tint-failed-ink")}>
                          {change >= 0 ? <TrendingUp aria-hidden="true" className="size-3.5" /> : <TrendingDown aria-hidden="true" className="size-3.5" />}
                          {change >= 0 ? "+" : "−"}
                          {Math.abs(change)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card eyebrow="Tendencia del equipo" title="Real vs práctica" description="Promedio semanal de la rúbrica. La práctica va por delante y arrastra a las llamadas reales.">
          <LineChart
            label="Promedio semanal real vs práctica"
            xLabels={weeks}
            min={50}
            max={90}
            formatY={(value) => String(Math.round(value))}
            series={[
              { key: "real", label: "Llamadas reales", color: "var(--win-orange)", values: realSeries },
              { key: "practice", label: "Práctica", color: "var(--viz-1)", values: practiceSeries, dashed: true },
            ]}
          />
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
        <Card eyebrow="Esta semana" title="Objeciones a entrenar" description="Las más frecuentes en llamadas reales, con la persona que las entrena.">
          <ul className="m-0 flex list-none flex-col gap-sm p-0">
            {topObjections.map((row, index) => {
              const persona = PERSONAS.find((item) => item.id === OBJECTION_PERSONA[row.kind]);
              return (
                <li key={row.kind} className="flex items-center gap-md rounded-card bg-white p-md shadow-tile">
                  <span className="font-display text-h2 leading-none text-tint-orange-bg-strong">{index + 1}</span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-label font-medium">{OBJECTION_LABELS[row.kind]}</span>
                    <span className="text-micro text-ink-muted">
                      En {formatPercent(row.share, 0)} de las llamadas · conversión {formatPercent(row.conversionWhenRaised, 0)}
                    </span>
                  </div>
                  {persona === undefined ? null : (
                    <Link href={`/entrenador/sesion/${persona.id}`} className="inline-flex shrink-0 items-center gap-2xs text-meta">
                      <Drama aria-hidden="true" className="size-4" />
                      {persona.archetype}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card
          eyebrow="Práctica asignada por brecha"
          title="Cada brecha en llamadas reales asigna su escenario"
          description="La brecha más baja de cada asesor en llamadas reales define la persona que practica esta semana."
          flush
        >
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[560px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Asesor</th>
                  <th className={TABLE.th}>Brecha (real)</th>
                  <th className={TABLE.th}>
                    <span className="sr-only">Asigna</span>
                  </th>
                  <th className={TABLE.th}>Persona asignada</th>
                </tr>
              </thead>
              <tbody>
                {ADVISORS.map((advisor) => {
                  const assignment = assignPractice(advisor.realScores, PERSONAS, 1)[0];
                  if (assignment === undefined) return null;
                  return (
                    <tr key={advisor.id} className={TABLE.row}>
                      <td className={TABLE.td}>
                        <Link href={`/coaching/${advisor.id}`}>{advisorShortName(advisor)}</Link>
                      </td>
                      <td className={TABLE.td}>
                        <span className="block">{RUBRIC_BY_ID[assignment.criterionId].shortLabel}</span>
                        <span className="block text-micro text-ink-muted">{advisor.realScores[assignment.criterionId]}/100</span>
                      </td>
                      <td className={cn(TABLE.td, "text-ink-faint")}>
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </td>
                      <td className={TABLE.td}>
                        <Link href={`/entrenador/sesion/${assignment.persona.id}`} className="block">
                          {assignment.persona.name}
                        </Link>
                        <span className="block text-micro text-ink-muted">{assignment.persona.archetype}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-2xl pb-xl">
            <Badge tone="info">Asignación automática (simulada)</Badge>
          </div>
        </Card>
      </div>

      <Card
        className="mt-xl"
        eyebrow="Confianza en el evaluador"
        title={`El evaluador IA coincide con los supervisores en el ${formatPercent(CALIBRATION.overall, 0)} de los casos`}
        description={`${CALIBRATION.sample} llamadas evaluadas por un supervisor y por la IA. Acuerdo = diferencia de 10 puntos o menos en el criterio. Se recalibra cada mes.`}
      >
        <BarList
          label="Acuerdo por criterio"
          max={1}
          items={CALIBRATION.byCriterion.map((row) => ({
            key: row.criterionId,
            label: RUBRIC_BY_ID[row.criterionId].label,
            value: row.agreement,
            valueLabel: formatPercent(row.agreement, 0),
            color: row.agreement >= 0.85 ? "var(--viz-3)" : "var(--viz-4)",
          }))}
        />
      </Card>
    </>
  );
}
