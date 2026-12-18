"use client";

import { ArrowRight, CheckCircle2, Quote, Sparkles, Target, TrendingDown, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import type { PersonalizedFeedbackReport } from "@/lib/coach/personalized-feedback";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import { CORPORATE_ACADEMY_BY_ID } from "@/lib/domain/academies";

export function PersonalizedFeedbackView({
  report,
  showPracticeCta = true,
}: {
  report: PersonalizedFeedbackReport;
  showPracticeCta?: boolean;
}) {
  const academyLabel = ACADEMY_LABEL_BY_ID[report.academy];
  const academyInfo = CORPORATE_ACADEMY_BY_ID[report.academy];

  if (!academyInfo.operational) {
    return (
      <Card
        eyebrow={academyLabel}
        title="Academia en preparación"
        description="Esta academia aún no cuenta con pautas oficiales ni escenarios aprobados para retroalimentación personalizada."
      >
        <Badge tone="neutral">En preparación</Badge>
      </Card>
    );
  }

  if (!report.hasHistory) {
    return (
      <Card
        eyebrow={`Retroalimentación · ${academyLabel}`}
        title="Aún no tienes prácticas registradas"
        description="Completa tu primera sesión de entrenamiento para recibir fortalezas, brechas y escenarios recomendados según tu desempeño real."
      >
        {report.recommendedScenario && showPracticeCta ? (
          <div className="flex flex-wrap items-center justify-between gap-md rounded-panel border border-border bg-surface-subtle p-md">
            <div>
              <p className="text-label font-medium text-ink">{report.recommendedScenario.name}</p>
              <p className="text-meta text-ink-muted">{report.recommendedScenario.objective}</p>
            </div>
            <ButtonLink href={report.recommendedScenario.href} size="sm">
              Iniciar primera práctica <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
          </div>
        ) : null}
      </Card>
    );
  }

  const { comparison } = report;

  return (
    <div className="flex flex-col gap-xl">
      <section aria-label="Resumen de retroalimentación" className="grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard
          emphasis="hero"
          label="Último puntaje"
          value={report.latestScore !== null ? `${report.latestScore}/100` : "—"}
          detail={academyLabel}
        />
        <StatCard
          label="Promedio histórico"
          value={report.averageScore !== null ? `${report.averageScore}/100` : "—"}
          detail={`${report.sessionCount} ${report.sessionCount === 1 ? "práctica" : "prácticas"}`}
        />
        <StatCard
          label="Evolución vs anterior"
          value={
            comparison.hasTrend && comparison.delta !== null
              ? `${comparison.delta > 0 ? "+" : ""}${comparison.delta} pts`
              : "Sin tendencia aún"
          }
          detail={comparison.hasTrend && comparison.previousScore !== null ? `Anterior: ${comparison.previousScore}/100` : "Requiere 2+ prácticas"}
        />
        <StatCard
          label="Principal brecha"
          value={report.gaps[0] ? report.gaps[0].shortLabel : "Sin brechas"}
          detail={report.gaps[0] ? `${report.gaps[0].averageScore}/100 promedio` : "Desempeño sólido"}
        />
      </section>

      <Card
        tone="focal"
        eyebrow={`Síntesis personalizada · ${academyLabel}`}
        title="Diagnóstico general"
        action={
          <Badge tone="info" title={report.aiNotice ?? "Motor de análisis ATENEA"}>
            {report.source === "ai" ? "IA + Reglas oficiales" : "Reglas oficiales"}
          </Badge>
        }
      >
        <p className="text-body text-ink">{report.synthesis}</p>
        {report.aiNotice ? <p className="mt-xs text-micro text-ink-muted">{report.aiNotice}</p> : null}
      </Card>

      <div className="grid grid-cols-2 gap-xl max-[960px]:grid-cols-1">
        <Card eyebrow="Fortalezas verificables" title="Qué hiciste bien">
          {report.strengths.length === 0 ? (
            <p className="text-meta text-ink-muted">
              Aún no hay criterios por encima de 70/100; enfócate en las recomendaciones prioritarias para consolidar tu base.
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-md p-0">
              {report.strengths.map((item) => (
                <li key={item.criterionId} className="rounded-panel border border-border bg-surface-subtle p-md">
                  <div className="flex items-center justify-between gap-sm">
                    <span className="flex items-center gap-xs text-label font-medium text-ink">
                      <CheckCircle2 aria-hidden="true" className="size-4 text-status-ok" />
                      {item.label}
                    </span>
                    <Badge tone="ready" className="tabular-nums">
                      {item.averageScore}/100
                    </Badge>
                  </div>
                  {item.evidence ? (
                    <p className="mt-xs flex items-start gap-2xs text-meta text-ink-muted">
                      <Quote aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                      <span>“{item.evidence}”</span>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card eyebrow="Oportunidades de mejora" title="Brechas y recomendaciones">
          {report.gaps.length === 0 ? (
            <p className="text-meta text-ink-muted">No se detectaron brechas críticas en tus prácticas registradas.</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-md p-0">
              {report.gaps.map((item) => (
                <li key={item.criterionId} className="rounded-panel border border-border bg-surface-subtle p-md">
                  <div className="flex items-center justify-between gap-sm">
                    <span className="flex items-center gap-xs text-label font-medium text-ink">
                      <Target aria-hidden="true" className="size-4 text-win-orange-deep" />
                      {item.label}
                    </span>
                    <div className="flex items-center gap-2xs">
                      {item.recurrentGap ? <Badge tone="failed">Recurrente</Badge> : null}
                      <Badge tone={item.averageScore < 60 ? "failed" : "orange"} className="tabular-nums">
                        {item.averageScore}/100
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-xs text-meta text-ink">{item.recommendation}</p>
                  {item.evidence ? (
                    <p className="mt-xs flex items-start gap-2xs text-micro text-ink-muted">
                      <Quote aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                      <span>Evidencia: “{item.evidence}”</span>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-xl max-[960px]:grid-cols-1">
        <Card eyebrow="Comparativa histórica" title="Evolución y errores recurrentes">
          <p className="text-meta text-ink">{comparison.note}</p>
          {comparison.hasTrend ? (
            <div className="mt-md flex flex-col gap-sm">
              {comparison.improvedCriteria.length > 0 ? (
                <div>
                  <p className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Mejoras observadas</p>
                  <div className="mt-xs flex flex-wrap gap-xs">
                    {comparison.improvedCriteria.map((c) => (
                      <Badge key={c.criterionId} tone="ready">
                        <TrendingUp aria-hidden="true" className="size-3" /> {c.label} (+{c.delta})
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
              {comparison.recurrentCriteria.length > 0 ? (
                <div>
                  <p className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Errores recurrentes (&lt; 70)</p>
                  <div className="mt-xs flex flex-wrap gap-xs">
                    {comparison.recurrentCriteria.map((c) => (
                      <Badge key={c.criterionId} tone="failed">
                        <TrendingDown aria-hidden="true" className="size-3" /> {c.label} · {c.count} veces ({c.avgScore}/100)
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </Card>

        <Card eyebrow="Próxima práctica sugerida" title="Escenario recomendado">
          {report.recommendedScenario === null ? (
            <p className="text-meta text-ink-muted">No hay escenarios activos disponibles para recomendar en esta academia.</p>
          ) : (
            <div className="flex flex-col gap-sm">
              <div className="flex flex-wrap items-center gap-xs">
                <Sparkles aria-hidden="true" className="size-4 text-win-orange-deep" />
                <span className="text-label font-medium text-ink">{report.recommendedScenario.name}</span>
                <Badge tone="neutral">{report.recommendedScenario.difficulty}</Badge>
              </div>
              <p className="text-meta text-ink-muted">{report.recommendedScenario.reason}</p>
              <p className="text-micro text-ink-muted">{report.recommendedScenario.objective}</p>
              {showPracticeCta ? (
                <div className="pt-xs">
                  <ButtonLink href={report.recommendedScenario.href} size="sm">
                    Practicar escenario recomendado <ArrowRight aria-hidden="true" className="size-4" />
                  </ButtonLink>
                </div>
              ) : null}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
