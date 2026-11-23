import { ArrowLeft, Bot, Clock, Lightbulb, RotateCcw, Sparkles, Unlock } from "lucide-react";

import { RubricScorecard } from "@/components/shared/rubric-scorecard";
import { SameRubricChip } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import type { ScoreMap } from "@/lib/domain/rubric";
import { PRACTICE_OUTCOME_LABELS, type Persona, type PracticeTurn } from "@/lib/domain/trainer";
import { formatClock } from "@/lib/format";
import { evaluatorSourceLabel } from "@/lib/evaluator/types";
import type { PracticeEvaluation } from "@/lib/voice/report";

import { HiddenInfoPanel, PersonaHeading } from "./persona-card";
import { ImprovementList, PracticeComparison, PracticeTranscript } from "./practice-report-parts";
import type { CoachingSummary } from "./use-live-coach";

export type VoiceReportProps = {
  persona: Persona;
  advisorName: string;
  realScores: ScoreMap;
  evaluation: PracticeEvaluation;
  transcript: readonly PracticeTurn[];
  durationSec: number;
  /** Whether live coaching was on, so scores with and without it can be compared. */
  coaching?: CoachingSummary;
  onPracticeAgain: () => void;
};

/** Which evaluator produced the report, shown as a small label. */
function sourceLabel(evaluation: PracticeEvaluation): string {
  if (evaluation.source === "ai") return evaluatorSourceLabel(evaluation.model ?? "modelo por defecto");
  if (evaluation.source === "elevenlabs") return "Análisis ElevenLabs";
  return "Evaluación preliminar";
}

/**
 * Presentational: the report of a live voice practice, laid out like the
 * seeded practice reports and scored with the same `RubricScorecard`.
 */
export function VoiceReport({
  persona,
  advisorName,
  realScores,
  evaluation,
  transcript,
  durationSec,
  coaching,
  onPracticeAgain,
}: VoiceReportProps) {
  const preliminary = evaluation.source === "preliminary";
  const outcomeTone = evaluation.outcome === "accepted" ? "ready" : evaluation.outcome === "rejected" ? "failed" : "note";
  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-xs">
          <SameRubricChip />
          <Badge tone={outcomeTone}>{PRACTICE_OUTCOME_LABELS[evaluation.outcome]}</Badge>
          {preliminary ? (
            <Badge tone="note">Evaluación preliminar</Badge>
          ) : (
            <Badge tone="info" icon={<Bot aria-hidden="true" className="size-3.5" />}>
              {sourceLabel(evaluation)}
            </Badge>
          )}
          <Badge tone="neutral" icon={<Clock aria-hidden="true" className="size-3.5" />}>
            <span className="tabular-nums">{formatClock(durationSec)}</span>
          </Badge>
          {coaching === undefined ? null : coaching.used ? (
            <Badge tone="orange" icon={<Lightbulb aria-hidden="true" className="size-3.5" />}>
              Practicado con coaching · {coaching.tipsShown} {coaching.tipsShown === 1 ? "tip" : "tips"}
            </Badge>
          ) : (
            <Badge tone="neutral">Practicado sin coaching</Badge>
          )}
          <span className="text-meta text-ink-muted">Asesor: {advisorName}</span>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <ButtonLink href="/entrenador" variant="secondary" icon={<ArrowLeft aria-hidden="true" className="size-4" />}>
            Volver al simulador
          </ButtonLink>
          <Button onClick={onPracticeAgain} icon={<RotateCcw aria-hidden="true" className="size-4" />}>
            Practicar de nuevo
          </Button>
        </div>
      </div>

      {preliminary ? (
        <Notice tone="note" title="Evaluación preliminar">
          Ni el evaluador IA ni el análisis de ElevenLabs respondieron a tiempo, así que estos puntajes salen de una revisión
          automática de palabras clave sobre la transcripción. Sirven como guía; el puntaje oficial lo da el evaluador con la
          misma rúbrica.
        </Notice>
      ) : null}

      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-xl max-[1180px]:grid-cols-1">
        <div className="flex min-w-0 flex-col gap-xl">
          <Card
            eyebrow="Evaluación"
            title="Rúbrica de la práctica"
            description="Puntaje, la cita de la práctica que lo justifica y la sugerencia. La diferencia compara con el promedio del asesor en llamadas reales."
            action={<SameRubricChip />}
          >
            <RubricScorecard
              scores={evaluation.scores}
              compareTo={{ label: "llamadas reales", scores: realScores }}
              evidenceLabel="Evidencia de la práctica"
            />
          </Card>

          <Card eyebrow="Transcripción" title="La práctica, turno a turno">
            {transcript.length === 0 ? (
              <p className="text-meta text-ink-muted">No se registraron intervenciones en esta llamada.</p>
            ) : (
              <PracticeTranscript turns={transcript} personaName={persona.name} />
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-xl">
          <Card tone="focal" eyebrow="Resultado" title="Práctica vs llamadas reales">
            <PracticeComparison scores={evaluation.scores} realScores={realScores} />
          </Card>

          {evaluation.summary === undefined ? null : (
            <Card eyebrow="Resumen del evaluador" title="Qué pasó en la llamada" action={<Sparkles aria-hidden="true" className="size-4 text-win-orange-deep" />}>
              <p className="text-meta">{evaluation.summary}</p>
            </Card>
          )}

          <Card eyebrow="Para la próxima" title="Qué cambiar">
            <ImprovementList improvements={evaluation.improvements} />
          </Card>

          <Card
            eyebrow="Información oculta revelada"
            title="Lo que el cliente sabía y no dijo"
            action={<Badge tone="ready" icon={<Unlock aria-hidden="true" className="size-3" />}>Revelada</Badge>}
          >
            <PersonaHeading persona={persona} />
            <HiddenInfoPanel persona={persona} revealed />
          </Card>
        </div>
      </div>
    </div>
  );
}
