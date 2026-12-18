import { ArrowLeft, Mic, Target, ThumbsUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LineChart } from "@/components/charts/line-chart";
import { PersonalizedFeedbackView } from "@/components/coaching/personalized-feedback-view";
import { SameRubricChip, ScorePill } from "@/components/shared/domain-badges";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { generateAdvisorFeedbackForAuthUser } from "@/lib/coach/feedback-server";
import { assignPractice, skillGaps, strengths } from "@/lib/domain/coaching";
import { RUBRIC, RUBRIC_BY_ID, weightedScore } from "@/lib/domain/rubric";
import { formatDurationSeconds } from "@/lib/admin/users-types";
import { formatNumber, formatPercent } from "@/lib/format";
import { PERSONAS, PERSONA_BY_ID } from "@/lib/mock/trainer";
import { loadSupervisorAdvisorById } from "@/lib/supervisor/team-data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ advisorId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { advisorId } = await params;
  const { advisor } = await loadSupervisorAdvisorById(advisorId);
  return { title: advisor?.name ?? "Asesor" };
}

export default async function AdvisorPage({ params }: Params) {
  const { advisorId } = await params;
  const { authorized, advisor } = await loadSupervisorAdvisorById(advisorId);
  if (!authorized || advisor === null) notFound();

  const feedbackPayload = advisor.authUserId
    ? await generateAdvisorFeedbackForAuthUser({
        authUserId: advisor.authUserId,
        academy: advisor.primaryAcademy,
        useAiSynthesis: false,
      })
    : null;
  const personalizedFeedback = feedbackPayload?.reportsByAcademy?.[advisor.primaryAcademy] ?? null;

  const realTotal = advisor.callsAnalyzed > 0 ? weightedScore(advisor.realScores) : null;
  const practiceTotal = advisor.practiceSessions > 0 ? weightedScore(advisor.practiceScores) : null;
  const basisScores = advisor.callsAnalyzed > 0 ? advisor.realScores : advisor.practiceScores;
  const gaps = skillGaps(basisScores);
  const strong = strengths(basisScores);
  const assignments = assignPractice(basisScores, PERSONAS);

  return (
    <>
      <Link href="/coaching" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver al equipo
      </Link>
      <PageHeader
        eyebrow="Coaching · Vista asesor"
        title={advisor.name}
        description={`${advisor.teamName} · ${advisor.tenureMonths} meses en WIN`}
        meta={<SameRubricChip />}
      />

      <section aria-label="Resumen del asesor" className="grid grid-cols-5 gap-md max-[1280px]:grid-cols-3 max-[640px]:grid-cols-1">
        <StatCard
          emphasis="hero"
          label="Rúbrica en llamadas reales"
          value={realTotal !== null ? `${realTotal}/100` : "—"}
          detail={`${formatNumber(advisor.callsAnalyzed)} llamadas analizadas`}
        />
        <StatCard
          label="Rúbrica en práctica"
          value={practiceTotal !== null ? `${practiceTotal}/100` : "—"}
          detail={`${advisor.practiceSessions} sesiones`}
        />
        <StatCard
          label="Tasa de resolución"
          value={advisor.practiceSessions > 0 ? formatPercent(advisor.conversion) : "—"}
          detail={`${advisor.resolvedCount} sesiones resueltas`}
        />
        <StatCard
          label="Duración promedio"
          value={advisor.practiceSessions > 0 ? formatDurationSeconds(advisor.avgDurationSec) : "—"}
          detail="Por sesión de práctica"
        />
        <StatCard
          label="Correo corporativo"
          value={advisor.correo || "—"}
          detail={advisor.primaryAcademy}
        />
      </section>

      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-xl pt-xl max-[1100px]:grid-cols-1">
        <Card
          eyebrow="Evolución"
          title="Llamadas reales vs práctica"
          description="Promedio semanal de la rúbrica en sesiones registradas."
        >
          {advisor.trend.length === 0 ? (
            <p className="text-meta text-ink-muted">
              Aún no hay sesiones de práctica registradas para mostrar la evolución semanal.
            </p>
          ) : (
            <LineChart
              label="Evolución semanal real vs práctica"
              xLabels={advisor.trend.map((point) => point.week)}
              min={0}
              max={100}
              formatY={(value) => String(Math.round(value))}
              series={[
                {
                  key: "real",
                  label: "Llamadas reales",
                  color: "var(--win-orange)",
                  values: advisor.trend.map((point) => (advisor.callsAnalyzed > 0 ? point.real : null)),
                },
                {
                  key: "practice",
                  label: "Práctica",
                  color: "var(--viz-1)",
                  values: advisor.trend.map((point) => point.practice),
                  dashed: true,
                },
              ]}
            />
          )}
        </Card>

        <Card eyebrow="Fortalezas y brechas" title="Criterio por criterio">
          <ul className="m-0 flex list-none flex-col gap-xs p-0">
            {RUBRIC.map((criterion) => {
              const real = advisor.realScores[criterion.id];
              const practice = advisor.practiceScores[criterion.id];
              const isGap = (advisor.callsAnalyzed > 0 || advisor.practiceSessions > 0) && gaps.includes(criterion.id);
              const isStrength =
                (advisor.callsAnalyzed > 0 || advisor.practiceSessions > 0) && strong.includes(criterion.id);
              return (
                <li
                  key={criterion.id}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_76px] items-center gap-sm text-meta"
                >
                  <span className="flex min-w-0 items-center gap-2xs">
                    {isGap ? <Target aria-label="Brecha" className="size-3.5 shrink-0 text-tint-failed-ink" /> : null}
                    {isStrength ? <ThumbsUp aria-label="Fortaleza" className="size-3.5 shrink-0 text-tint-ready-ink" /> : null}
                    <span
                      className={cn(
                        "truncate",
                        isGap && "font-medium text-tint-failed-ink",
                        isStrength && "font-medium text-tint-ready-ink",
                      )}
                    >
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
        <Card
          eyebrow="Práctica asignada"
          title="Para cerrar sus brechas"
          description="Recomendada automáticamente según sus puntajes registrados."
        >
          <ul className="m-0 flex list-none flex-col gap-sm p-0">
            {assignments.map((assignment) => (
              <li key={assignment.persona.id} className="flex flex-wrap items-center gap-md rounded-card bg-white p-md shadow-tile">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-micro text-tint-failed-ink">
                    Brecha: {RUBRIC_BY_ID[assignment.criterionId].label} ({basisScores[assignment.criterionId]})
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
          {advisor.sessions.length === 0 ? (
            <p className="mt-md border-t border-line-hair pt-md text-meta text-ink-muted">
              Aún no registra sesiones de práctica en Supabase.
            </p>
          ) : (
            <div className="mt-md flex flex-col gap-xs border-t border-line-hair pt-md">
              <p className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Reportes de práctica</p>
              {advisor.sessions.map((session) => {
                const href =
                  session.academy === "atc"
                    ? `/entrenador-atc/reportes/${session.id}`
                    : `/entrenador/reportes/${session.id}`;
                const personaName = session.personaId
                  ? (PERSONA_BY_ID[session.personaId]?.name ?? session.personaId)
                  : (session.scenarioId ?? "Práctica");
                return (
                  <Link key={session.id} href={href} className="flex items-center justify-between gap-sm text-meta">
                    <span>
                      {session.dateLabel || session.id} · {personaName} · {session.outcome}
                    </span>
                    {session.overallScore !== null ? (
                      <ScorePill score={session.overallScore} />
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card eyebrow="Llamadas reales" title="Analizadas por la IA" flush>
          <p className="px-2xl pb-xl text-meta text-ink-muted">
            Sin llamadas reales analizadas vinculadas a este asesor aún.
          </p>
        </Card>
      </div>

      {personalizedFeedback ? (
        <section aria-label="Retroalimentación personalizada del asesor" className="pt-xl">
          <PersonalizedFeedbackView report={personalizedFeedback} showPracticeCta={false} />
        </section>
      ) : null}
    </>
  );
}
