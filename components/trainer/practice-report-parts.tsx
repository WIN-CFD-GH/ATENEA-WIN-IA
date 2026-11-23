import { ArrowRight } from "lucide-react";

import { ScoreDial } from "@/components/shared/domain-badges";
import { RUBRIC, toScoreMap, weightedScore, type CriterionScore, type ScoreMap } from "@/lib/domain/rubric";
import type { Improvement, PracticeTurn } from "@/lib/domain/trainer";
import { formatClock, formatDeltaPoints } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Presentational pieces of a practice report, shared by the seeded reports
 * (/entrenador/reportes/[sessionId]) and the live voice session's report.
 */

/** Practice total vs the advisor's real-call average, overall and per criterion. */
export function PracticeComparison({ scores, realScores }: { scores: readonly CriterionScore[]; realScores: ScoreMap }) {
  const practiceTotal = weightedScore(scores);
  const realTotal = weightedScore(realScores);
  const practiceMap = toScoreMap(scores);
  const delta = practiceTotal - realTotal;
  return (
    <>
      <div className="flex items-center justify-around gap-md">
        <ScoreDial score={practiceTotal} label="Esta práctica" />
        <ScoreDial score={realTotal} label="Promedio real" size={80} />
      </div>
      <p className={cn("text-center text-label font-medium", delta >= 0 ? "text-tint-ready-ink" : "text-tint-failed-ink")}>
        {formatDeltaPoints(delta, 0)} frente a sus llamadas reales
      </p>
      <ul className="m-0 flex list-none flex-col gap-2xs p-0">
        {RUBRIC.map((criterion) => {
          const practice = practiceMap[criterion.id];
          const real = realScores[criterion.id];
          return (
            <li key={criterion.id} className="grid grid-cols-[minmax(0,1fr)_120px_44px] items-center gap-sm text-meta">
              <span className="truncate">{criterion.shortLabel}</span>
              <span aria-hidden="true" className="relative h-2.5 rounded-pill bg-white/80">
                <span className="absolute inset-y-0 left-0 rounded-pill bg-viz-muted" style={{ width: `${real}%` }} />
                <span className="absolute -top-0.5 h-3.5 w-[3px] rounded-pill bg-win-orange" style={{ left: `${practice}%` }} />
              </span>
              <span className={cn("text-right tabular-nums", practice >= real ? "text-tint-ready-ink" : "text-tint-failed-ink")}>
                {formatDeltaPoints(practice - real, 0).replace(" pts", "")}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-micro text-ink-muted">Barra gris: promedio real. Marca naranja: esta práctica.</p>
    </>
  );
}

/** "En lugar de … / Prueba …" coaching lines. */
export function ImprovementList({ improvements }: { improvements: readonly Improvement[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-sm p-0">
      {improvements.map((item) => (
        <li key={`${item.instead}-${item.tryThis}`} className="flex flex-col gap-2xs rounded-card bg-white p-md shadow-tile text-meta">
          <span className="text-tint-failed-ink">
            <span className="text-micro font-medium uppercase tracking-eyebrow">En lugar de</span> {item.instead}
          </span>
          <span className="flex items-start gap-2xs text-tint-ready-ink">
            <ArrowRight aria-hidden="true" className="mt-[3px] size-3.5 shrink-0" />
            <span>
              <span className="text-micro font-medium uppercase tracking-eyebrow">Prueba</span> {item.tryThis}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** One turn per bubble: the advisor on the left, the simulated customer on the right. */
export function PracticeTranscript({ turns, personaName }: { turns: readonly PracticeTurn[]; personaName: string }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-xs p-0">
      {turns.map((turn, index) => {
        const isAdvisor = turn.speaker === "advisor";
        return (
          <li key={`${turn.at}-${index}`} className={cn("flex", isAdvisor ? "justify-start" : "justify-end")}>
            <div
              className={cn(
                "flex max-w-[82%] flex-col gap-3xs rounded-card px-md py-sm text-label shadow-tile",
                isAdvisor ? "rounded-tl-chip bg-white" : "rounded-tr-chip bg-tile-voice",
              )}
            >
              <span className="text-micro text-ink-muted">
                <span className={cn("font-medium", isAdvisor ? "text-win-orange-deep" : "text-viz-1")}>
                  {isAdvisor ? "Asesor" : `${personaName} (simulado)`}
                </span>{" "}
                · <span className="tabular-nums">{formatClock(turn.at)}</span>
              </span>
              <span>{turn.text}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
