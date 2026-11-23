import { Lightbulb, Quote } from "lucide-react";

import { Meter } from "@/components/ui/meter";
import { formatDeltaPoints } from "@/lib/format";
import { RUBRIC, RUBRIC_NAME, type CriterionScore, type ScoreMap } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";

import { ScorePill } from "./domain-badges";

export type RubricScorecardProps = {
  scores: readonly CriterionScore[];
  /** Optional reference per criterion (e.g. the advisor's real-call average). */
  compareTo?: { label: string; scores: ScoreMap };
  /** Label for the quotes ("Evidencia de la llamada" / "Evidencia de la práctica"). */
  evidenceLabel?: string;
};

/**
 * Presentational: the shared rubric, criterion by criterion — score, weight,
 * the verbatim quote that justifies it and the coaching line. The SAME
 * component renders real calls and practice sessions: one yardstick.
 */
export function RubricScorecard({ scores, compareTo, evidenceLabel = "Evidencia" }: RubricScorecardProps) {
  const byId = new Map(scores.map((item) => [item.criterionId, item]));
  return (
    <div className="flex flex-col gap-sm">
      <p className="text-micro text-ink-muted">{RUBRIC_NAME} · 7 criterios ponderados, total 0–100</p>
      <ol className="m-0 flex list-none flex-col gap-sm p-0">
        {RUBRIC.map((criterion) => {
          const item = byId.get(criterion.id);
          if (item === undefined) return null;
          const reference = compareTo?.scores[criterion.id];
          const delta = reference === undefined ? undefined : item.score - reference;
          return (
            <li key={criterion.id} className="flex flex-col gap-xs rounded-card bg-white p-lg shadow-tile">
              <div className="flex flex-wrap items-center justify-between gap-sm">
                <div className="flex min-w-0 items-baseline gap-xs">
                  <span className="text-label font-medium">{criterion.label}</span>
                  <span className="text-micro text-ink-muted">peso {criterion.weight}%</span>
                </div>
                <div className="flex items-center gap-sm">
                  {delta === undefined ? null : (
                    <span
                      className={cn(
                        "text-micro font-medium tabular-nums",
                        delta >= 0 ? "text-tint-ready-ink" : "text-tint-failed-ink",
                      )}
                      title={`${compareTo?.label}: ${reference}`}
                    >
                      {formatDeltaPoints(delta, 0)} vs {compareTo?.label}
                    </span>
                  )}
                  <ScorePill score={item.score} />
                </div>
              </div>
              <Meter value={item.score} label={`${criterion.label}: ${item.score}`} />
              <blockquote className="m-0 flex gap-xs rounded-panel bg-tile-voice px-md py-sm text-meta">
                <Quote aria-hidden="true" className="mt-[2px] size-3.5 shrink-0 text-tint-note-ink" />
                <span>
                  <span className="sr-only">{evidenceLabel}: </span>“{item.evidence}”
                </span>
              </blockquote>
              <p className="flex gap-xs text-meta text-ink-muted">
                <Lightbulb aria-hidden="true" className="mt-[2px] size-3.5 shrink-0 text-win-orange-deep" />
                <span>{item.suggestion}</span>
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
