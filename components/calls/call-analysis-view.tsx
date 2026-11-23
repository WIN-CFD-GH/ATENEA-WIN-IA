"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  EvaluatingIndicator,
  EvaluationOutcome,
  EvaluationSummary,
  EvaluatorSourceBadge,
  OUTCOME_TONE,
} from "@/components/evaluator/evaluation-panels";
import { useLiveEvaluation } from "@/components/evaluator/use-live-evaluation";
import { RubricScorecard } from "@/components/shared/rubric-scorecard";
import { SameRubricChip } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, GLASS } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Segmented } from "@/components/ui/segmented";
import { EVALUATOR_OUTCOME_LABELS, type EvaluationContext, type EvaluatorTurn } from "@/lib/evaluator/types";
import { cn } from "@/lib/utils";

type Mode = "precomputed" | "live";

const MODE_OPTIONS = [
  { value: "precomputed", label: "Análisis precalculado" },
  { value: "live", label: "Análisis en vivo" },
] as const;

export type CallAnalysisViewProps = {
  /** Player + transcript, rendered by the server page. */
  workspace: ReactNode;
  /** The seeded analysis, rendered by the server page, slot by slot. */
  precomputed: { rubric: ReactNode; summary: ReactNode; outcome: ReactNode };
  /** Cards that stay the same in both modes (typification). */
  aside: ReactNode;
  precomputedTotal: number;
  turns: readonly EvaluatorTurn[];
  context: EvaluationContext;
};

/**
 * Container: call detail with a switch between the precomputed analysis and a
 * live one from the shared AI evaluator (`/api/evaluate`) — the same evaluator
 * and the same `RubricScorecard` that score practice sessions.
 */
export function CallAnalysisView({ workspace, precomputed, aside, precomputedTotal, turns, context }: CallAnalysisViewProps) {
  const [mode, setMode] = useState<Mode>("precomputed");
  const { state, elapsedMs, run } = useLiveEvaluation();
  const loading = state.kind === "loading";

  const analyze = () => {
    setMode("live");
    void run({ turns: [...turns], context });
  };

  const live = (slot: "rubric" | "summary" | "outcome"): ReactNode => {
    if (state.kind === "done") {
      const { evaluation } = state;
      if (slot === "rubric") {
        return (
          <Card
            eyebrow="Rúbrica comercial · en vivo"
            title="Evaluación criterio por criterio"
            action={<EvaluatorSourceBadge model={evaluation.model} />}
          >
            <RubricScorecard scores={evaluation.criteria} evidenceLabel="Evidencia de la llamada" />
          </Card>
        );
      }
      if (slot === "summary") {
        return (
          <Card tone="focal" eyebrow="Resumen del evaluador IA" title={EVALUATOR_OUTCOME_LABELS[evaluation.outcome]} action={<SameRubricChip />}>
            <EvaluationSummary evaluation={evaluation} compareTotal={precomputedTotal} />
          </Card>
        );
      }
      return (
        <Card
          eyebrow="Resultado de la llamada · en vivo"
          title="Lo que dijo el cliente"
          description="Cada cita se verificó contra la transcripción."
          action={<Badge tone={OUTCOME_TONE[evaluation.outcome]}>{EVALUATOR_OUTCOME_LABELS[evaluation.outcome]}</Badge>}
        >
          <EvaluationOutcome evaluation={evaluation} />
        </Card>
      );
    }
    // Only the summary slot carries the status; the other live slots stay empty meanwhile.
    if (slot !== "summary") return null;
    if (state.kind === "loading") {
      return (
        <Card tone="focal" eyebrow="Análisis en vivo" title="Evaluando con la rúbrica…">
          <EvaluatingIndicator elapsedMs={elapsedMs} />
        </Card>
      );
    }
    if (state.kind === "error") {
      return (
        <Card tone="focal" eyebrow="Análisis en vivo" title="No se pudo analizar la llamada">
          <Notice tone="note" title={state.reason === "unavailable" ? "Evaluador IA no disponible" : "El evaluador no respondió"}>
            {state.message} El análisis precalculado sigue disponible.
          </Notice>
          <div className="flex flex-wrap gap-sm">
            {state.reason === "unavailable" || state.reason === "invalid" ? null : (
              <Button onClick={analyze} icon={<RotateCcw aria-hidden="true" className="size-4" />}>
                Reintentar
              </Button>
            )}
            <Button variant="secondary" onClick={() => setMode("precomputed")}>
              Ver análisis precalculado
            </Button>
          </div>
        </Card>
      );
    }
    return (
      <Card tone="focal" eyebrow="Análisis en vivo" title="Analiza esta llamada con IA">
        <p className="text-meta">
          Envía la transcripción al evaluador IA (el mismo que puntúa las prácticas) y compara su resultado con el análisis
          precalculado.
        </p>
        <Button onClick={analyze} icon={<Sparkles aria-hidden="true" className="size-4" />} className="self-start">
          Analizar con IA
        </Button>
      </Card>
    );
  };

  const slot = (name: "rubric" | "summary" | "outcome") => (mode === "live" ? live(name) : precomputed[name]);

  return (
    <div className="flex flex-col gap-xl">
      <div className={cn(GLASS, "flex flex-wrap items-center justify-between gap-md px-xl py-md")}>
        <Segmented label="Análisis" options={MODE_OPTIONS} value={mode} onChange={setMode} />
        <div className="flex flex-wrap items-center gap-sm">
          {state.kind === "done" ? <EvaluatorSourceBadge model={state.evaluation.model} /> : null}
          <Button
            onClick={analyze}
            disabled={loading}
            icon={<Sparkles aria-hidden="true" className={cn("size-4", loading && "animate-pulse")} />}
          >
            {loading ? "Analizando…" : state.kind === "done" ? "Volver a analizar" : "Analizar con IA"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-xl max-[1180px]:grid-cols-1">
        <div className="flex min-w-0 flex-col gap-xl">
          {workspace}
          {slot("rubric")}
        </div>
        <div className="flex min-w-0 flex-col gap-xl">
          {slot("summary")}
          {slot("outcome")}
          {aside}
        </div>
      </div>
    </div>
  );
}
