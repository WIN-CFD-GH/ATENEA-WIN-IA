import { Bot, LoaderCircle, Quote } from "lucide-react";

import { ScoreDial } from "@/components/shared/domain-badges";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Meter } from "@/components/ui/meter";
import { INTEREST_LABELS } from "@/lib/domain/calls";
import { RUBRIC, scoreBand } from "@/lib/domain/rubric";
import {
  EVALUATOR_LOSS_REASON_LABELS,
  EVALUATOR_OBJECTION_LABELS,
  EVALUATOR_OUTCOME_LABELS,
  evaluatorSourceLabel,
  type EvaluatorOutcome,
  type TranscriptEvaluation,
} from "@/lib/evaluator/types";

/**
 * Presentational pieces of a live evaluation from the shared AI evaluator,
 * used next to the shared `RubricScorecard` on call detail and in the
 * transcript analyzer.
 */

export const OUTCOME_TONE: Record<EvaluatorOutcome, BadgeTone> = { sale: "ready", "no-sale": "failed", "next-step": "note" };

export function EvaluatorSourceBadge({ model }: { model: string }) {
  return (
    <Badge tone="info" icon={<Bot aria-hidden="true" className="size-3.5" />}>
      {evaluatorSourceLabel(model)}
    </Badge>
  );
}

/** Typical latency of one evaluation, for the progress estimate. */
const EXPECTED_MS = 20_000;

/** Progress while the evaluator works: spinner, estimated meter, what is being produced. */
export function EvaluatingIndicator({ elapsedMs, title = "El evaluador IA está puntuando la llamada…" }: { elapsedMs: number; title?: string }) {
  const progress = Math.min(92, (elapsedMs / EXPECTED_MS) * 100);
  return (
    <div className="flex flex-col gap-md" aria-live="polite">
      <div className="flex items-center gap-md">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill bg-white text-win-orange-deep shadow-tile">
          <LoaderCircle aria-hidden="true" className="size-6 animate-spin" />
        </span>
        <div className="flex flex-col gap-3xs">
          <p className="text-label font-medium">{title}</p>
          <p className="text-meta text-ink-muted">
            {RUBRIC.length} criterios ponderados, cada uno con su cita verificada y una sugerencia. Suele tardar entre 10 y 30 s ·{" "}
            <span className="tabular-nums">{Math.floor(elapsedMs / 1000)} s</span>
          </p>
        </div>
      </div>
      <Meter value={progress} size="md" color="var(--color-win-orange)" label="Progreso de la evaluación" />
    </div>
  );
}

/** Total, band and the evaluator's summary; optionally the precomputed total beside it. */
export function EvaluationSummary({ evaluation, compareTotal }: { evaluation: TranscriptEvaluation; compareTotal?: number }) {
  return (
    <div className="flex flex-col gap-md">
      <div className="flex items-center gap-lg">
        <ScoreDial score={evaluation.total} label={`En vivo · ${scoreBand(evaluation.total)}`} />
        {compareTotal === undefined ? null : <ScoreDial score={compareTotal} label="Precalculado" size={72} />}
        <p className="text-meta">{evaluation.summary}</p>
      </div>
      <p className="text-micro text-ink-muted">
        {(evaluation.latencyMs / 1000).toFixed(1)} s · {evaluation.droppedQuotes === 0
          ? "todas las citas verificadas contra la transcripción"
          : `${evaluation.droppedQuotes} cita(s) descartada(s) por no aparecer en la transcripción`}
      </p>
    </div>
  );
}

function Field({ label, value, quote }: { label: string; value: string; quote?: string | null }) {
  return (
    <div className="flex flex-col gap-3xs border-b border-tile-hairline pb-sm last:border-b-0 last:pb-0">
      <dt className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">{label}</dt>
      <dd className="m-0 flex flex-col gap-3xs">
        <span className="text-label font-medium">{value}</span>
        {quote === undefined || quote === null ? null : (
          <span className="flex gap-2xs text-meta text-ink-muted">
            <Quote aria-hidden="true" className="mt-[3px] size-3 shrink-0" />
            <span>“{quote}”</span>
          </span>
        )}
      </dd>
    </div>
  );
}

/** Outcome, loss reason, competitor, interest and objections — each with its verified quote. */
export function EvaluationOutcome({ evaluation }: { evaluation: TranscriptEvaluation }) {
  return (
    <div className="flex flex-col gap-md">
      <dl className="m-0 flex flex-col gap-sm">
        <Field label="Resultado" value={EVALUATOR_OUTCOME_LABELS[evaluation.outcome]} quote={evaluation.outcomeQuote} />
        {evaluation.lossReason === null ? null : (
          <Field label="Motivo de pérdida" value={EVALUATOR_LOSS_REASON_LABELS[evaluation.lossReason]} />
        )}
        {evaluation.competitorMentioned === null ? null : (
          <Field label="Competidor mencionado" value={evaluation.competitorMentioned} />
        )}
        <Field label="Nivel de interés" value={INTEREST_LABELS[evaluation.interestLevel]} />
      </dl>
      {evaluation.objections.length === 0 ? (
        <p className="text-meta text-ink-muted">El cliente no planteó objeciones.</p>
      ) : (
        <div className="flex flex-col gap-xs">
          <span className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Objeciones</span>
          <ul className="m-0 flex list-none flex-col gap-xs p-0">
            {evaluation.objections.map((objection) => (
              <li key={objection.kind} className="flex flex-col gap-3xs rounded-panel bg-white/70 px-md py-sm">
                <Badge tone="neutral" className="self-start">
                  {EVALUATOR_OBJECTION_LABELS[objection.kind]}
                </Badge>
                {objection.quote === null ? null : <span className="text-meta text-ink-muted">“{objection.quote}”</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
