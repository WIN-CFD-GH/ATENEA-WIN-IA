import { ArrowLeft, Mic, ThumbsUp, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LineChart } from "@/components/charts/line-chart";
import { SameRubricChip, ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { LOSS_REASON_LABELS } from "@/lib/domain/calls";
import { assignPractice, skillGaps, strengths } from "@/lib/domain/coaching";
import { RUBRIC, RUBRIC_BY_ID, weightedScore } from "@/lib/domain/rubric";
import { PRACTICE_OUTCOME_LABELS } from "@/lib/domain/trainer";
import { formatClock, formatNumber, formatPercent } from "@/lib/format";
import { ADVISORS, ADVISOR_BY_ID } from "@/lib/mock/advisors";
import { PERSONAS, PERSONA_BY_ID } from "@/lib/mock/trainer";
import { callScore, callsForAdvisor, practiceForAdvisor } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Params = { params: Promise<{ advisorId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ADVISORS.map((advisor) => ({ advisorId: advisor.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { advisorId } = await params;
  return { title: ADVISOR_BY_ID[advisorId]?.name ?? "Asesor" };
}

export default async function AdvisorPage({ params }: Params) {
  const { advisorId } = await params;
  const advisor = ADVISOR_BY_ID[advisorId];
  if (advisor === undefined) notFound();

  const realTotal = weightedScore(advisor.realScores);
  const practiceTotal = weightedScore(advisor.practiceScores);
  const gaps = skillGaps(advisor.realScores);
  const strong = strengths(advisor.realScores);
  const assignments = assignPractice(advisor.realScores, PERSONAS);
  const calls = callsForAdvisor(advisor.id);
  const sessions = practiceForAdvisor(advisor.id);

  return (
    <>
      <Link href="/coaching" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver al equipo
      </Link>
      <PageHeader
        eyebrow="Coaching · Vista asesor"
        title={advisor.name}
        description={`${advisor.team} · ${advisor.tenureMonths} meses en WIN`}
        meta={<SameRubricChip />}
      />

      <section aria-label="Resumen del asesor" className="grid grid-cols-5 gap-md max-[1280px]:grid-cols-3 max-[640px]:grid-cols-1">
        <StatCard emphasis="hero" label="Rúbrica en llamadas reales" value={`${realTotal}/100`} detail={`${formatNumber(advisor.callsAnalyzed)} llamadas analizadas`} />
        <StatCard label="Rúbrica en práctica" value={`${practiceTotal}/100`} detail={`${advisor.practiceSessions} sesiones`} />
        <StatCard label="Conversión lead → venta" value={formatPercent(advisor.conversion)} detail="Últimos 30 días" />
        <StatCard label="Ventas en segmentos de valor" value={formatPercent(advisor.valuableSalesShare, 0)} detail="Platinum, Gold y Silver" />
        <StatCard label="Ratio habla / escucha" value={`${formatNumber(advisor.talkListenRatio, 2)}×`} detail={`${formatNumber(advisor.discoveryQuestions, 1)} preguntas de descubrimiento por llamada`} />
      </section>

      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
        <Card eyebrow="Evolución" title="Llamadas reales vs práctica" description="Promedio semanal de la rúbrica. Las semanas sin práctica quedan en blanco.">
          <LineChart
            label="Evolución semanal real vs práctica"
            xLabels={advisor.trend.map((point) => point.week)}
            min={40}
            max={100}
            formatY={(value) => String(Math.round(value))}
            series={[
              { key: "real", label: "Llamadas reales", color: "var(--win-orange)", values: advisor.trend.map((point) => point.real) },
              { key: "practice", label: "Práctica", color: "var(--viz-1)", values: advisor.trend.map((point) => point.practice), dashed: true },
            ]}
          />
        </Card>

        <Card eyebrow="Fortalezas y brechas" title="Criterio por criterio">
          <ul className="m-0 flex list-none flex-col gap-xs p-0">
            {RUBRIC.map((criterion) => {
              const real = advisor.realScores[criterion.id];
              const practice = advisor.practiceScores[criterion.id];
              const isGap = gaps.includes(criterion.id);
              const isStrength = strong.includes(criterion.id);
              return (
                <li key={criterion.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_76px] items-center gap-sm text-meta">
                  <span className="flex min-w-0 items-center gap-2xs">
                    {isGap ? <Target aria-label="Brecha" className="size-3.5 shrink-0 text-tint-failed-ink" /> : null}
                    {isStrength ? <ThumbsUp aria-label="Fortaleza" className="size-3.5 shrink-0 text-tint-ready-ink" /> : null}
                    <span className={cn("truncate", isGap && "font-medium text-tint-failed-ink", isStrength && "font-medium text-tint-ready-ink")}>
                      {criterion.shortLabel}
                    </span>
                  </span>
                  <span aria-hidden="true" className="relative h-2.5 rounded-pill bg-track">
                    <span className="absolute inset-y-0 left-0 rounded-pill bg-win-orange" style={{ width: `${real}%` }} />
                    <span className="absolute -top-0.5 h-3.5 w-[3px] rounded-pill bg-viz-1" style={{ left: `${practice}%` }} />
                  </span>
                  <span className="text-right tabular-nums">
                    {real} <span className="text-ink-muted">/ {practice}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-micro text-ink-muted">Barra naranja: llamadas reales. Marca azul: práctica. Cifras: real / práctica.</p>
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
        <Card eyebrow="Práctica asignada" title="Para cerrar sus brechas" description="Asignada automáticamente según sus puntajes en llamadas reales.">
          <ul className="m-0 flex list-none flex-col gap-sm p-0">
            {assignments.map((assignment) => (
              <li key={assignment.persona.id} className="flex flex-wrap items-center gap-md rounded-card bg-white p-md shadow-tile">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-micro text-tint-failed-ink">
                    Brecha: {RUBRIC_BY_ID[assignment.criterionId].label} ({advisor.realScores[assignment.criterionId]})
                  </span>
                  <span className="text-label font-medium">{assignment.persona.name}</span>
                  <span className="text-micro text-ink-muted">
                    {assignment.persona.archetype} · {assignment.persona.difficulty}
                  </span>
                </div>
                <ButtonLink href={`/entrenador/sesion/${assignment.persona.id}`} size="sm" icon={<Mic aria-hidden="true" className="size-3.5" />}>
                  Practicar
                </ButtonLink>
              </li>
            ))}
          </ul>
          {sessions.length === 0 ? null : (
            <div className="flex flex-col gap-xs border-t border-line-hair pt-md">
              <p className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Reportes de práctica</p>
              {sessions.map((session) => (
                <Link key={session.id} href={`/entrenador/reportes/${session.id}`} className="flex items-center justify-between gap-sm text-meta">
                  <span>
                    {session.id} · {PERSONA_BY_ID[session.personaId]?.name} · {PRACTICE_OUTCOME_LABELS[session.outcome]}
                  </span>
                  <ScorePill score={weightedScore(session.evaluation)} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card eyebrow="Llamadas recientes" title="Analizadas por la IA" flush>
          {calls.length === 0 ? (
            <p className="px-2xl pb-xl text-meta text-ink-muted">Sin llamadas en la muestra de esta demo.</p>
          ) : (
            <div className={TABLE.wrap}>
              <table className={cn(TABLE.table, "min-w-[520px]")}>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th className={TABLE.th}>Llamada</th>
                    <th className={TABLE.th}>Cliente</th>
                    <th className={TABLE.th}>Resultado</th>
                    <th className={cn(TABLE.th, TABLE.num)}>Rúbrica</th>
                  </tr>
                </thead>
                <tbody>
                  {calls.map((call) => {
                    const sale = call.analysis.outcome.value === "sale";
                    return (
                      <tr key={call.id} className={TABLE.row}>
                        <td className={TABLE.td}>
                          <Link href={`/llamadas/${call.id}`} className="block">
                            {call.id}
                          </Link>
                          <span className="block text-micro text-ink-muted">
                            {call.dateLabel} · {formatClock(call.durationSec)}
                          </span>
                        </td>
                        <td className={TABLE.td}>{call.customerName}</td>
                        <td className={TABLE.td}>
                          <Badge tone={sale ? "ready" : "failed"}>
                            {sale ? "Venta" : call.analysis.lossReason === undefined ? "No venta" : LOSS_REASON_LABELS[call.analysis.lossReason.value]}
                          </Badge>
                        </td>
                        <td className={cn(TABLE.td, TABLE.num)}>
                          <ScorePill score={callScore(call)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
