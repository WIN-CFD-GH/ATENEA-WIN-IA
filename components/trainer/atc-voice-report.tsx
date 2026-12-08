import { ScorePill } from "@/components/shared/domain-badges";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { Notice } from "@/components/ui/notice";
import { ATC_RUBRIC, ATC_RUBRIC_BY_ID, ATC_RUBRIC_NAME, atcWeightedScore } from "@/lib/domain/atc-rubric";
import { ATC_OUTCOME_LABELS, type AtcOutcome, type AtcScenario } from "@/lib/domain/atc-trainer";
import type { Improvement, PracticeTurn } from "@/lib/domain/trainer";
import { formatClock } from "@/lib/format";
import type { AtcPracticeEvaluation } from "@/lib/voice/atc-report";

const OUTCOME_TONE: Record<AtcOutcome, BadgeTone> = {
  resolved: "ready",
  transferred: "info",
  unresolved: "failed",
};

const SOURCE_LABEL = {
  ai: "Evaluador IA (OpenRouter · Pauta ATC)",
  elevenlabs: "Análisis post-llamada ElevenLabs",
  preliminary: "Evaluación preliminar (palabras clave)",
} as const;

export function AtcVoiceReport({
  scenario,
  evaluation,
  transcript,
  durationSec,
}: {
  scenario: AtcScenario;
  evaluation: AtcPracticeEvaluation;
  transcript: readonly PracticeTurn[];
  durationSec: number;
}) {
  const total = atcWeightedScore(evaluation.scores);
  const scoreMap = new Map(evaluation.scores.map((s) => [s.criterionId, s]));

  return (
    <div className="flex flex-col gap-lg">
      <Card
        eyebrow={ATC_RUBRIC_NAME}
        title={`Resultado de práctica · ${scenario.title}`}
        action={<ScorePill score={total} />}
      >
        <div className="flex flex-wrap items-center gap-xs">
          <Badge tone={OUTCOME_TONE[evaluation.outcome]}>{ATC_OUTCOME_LABELS[evaluation.outcome]}</Badge>
          <Badge tone="neutral">Duración: {formatClock(durationSec)}</Badge>
          <Badge tone="neutral">
            {evaluation.source === "ai" && evaluation.model
              ? `Evaluador IA (${evaluation.model})`
              : SOURCE_LABEL[evaluation.source]}
          </Badge>
        </div>
        {evaluation.summary ? <p className="text-body text-ink-muted">{evaluation.summary}</p> : null}
      </Card>

      <Notice tone="note" title="Pauta de Calidad ATC aplicada">
        Esta calificación evalúa los 8 criterios observables en la llamada de voz ({ATC_RUBRIC.map((c) => `${c.shortLabel} ${c.weight}%`).join(" · ")}). El registro y tipificación en CRM se realizan en tus herramientas externas.
      </Notice>

      <Card eyebrow="Desglose por criterio" title="Evaluación según Pauta ATC">
        <div className="flex flex-col gap-md">
          {ATC_RUBRIC.map((criterion) => {
            const item = scoreMap.get(criterion.id);
            const score = item?.score ?? 0;
            return (
              <div key={criterion.id} className="border-b border-border pb-md last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-xs">
                  <span className="font-medium text-ink">
                    {criterion.label} <span className="text-meta text-ink-muted">({criterion.weight}%)</span>
                  </span>
                  <ScorePill score={score} />
                </div>
                <div className="mt-xs">
                  <Meter value={score} />
                </div>
                {item?.evidence ? (
                  <p className="mt-xs text-meta text-ink-muted">
                    <span className="font-medium text-ink">Evidencia: </span>“{item.evidence}”
                  </p>
                ) : null}
                {item?.suggestion ? (
                  <p className="mt-2xs text-meta text-ink">
                    <span className="font-medium text-orange-text">Sugerencia: </span>
                    {item.suggestion}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </Card>

      {evaluation.improvements.length > 0 ? (
        <Card eyebrow="Foco de mejora" title="Qué cambiar en tu próxima atención">
          <ul className="flex flex-col gap-sm">
            {evaluation.improvements.map((imp: Improvement, idx: number) => (
              <li key={idx} className="rounded-md border border-border p-sm text-meta">
                <p className="text-ink-muted">
                  <span className="font-medium text-ink">En lugar de: </span>
                  {imp.instead}
                </p>
                <p className="mt-2xs text-ink">
                  <span className="font-medium text-orange-text">Prueba: </span>
                  {imp.tryThis}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card eyebrow="Registro de audio" title="Transcripción de la llamada">
        {transcript.length === 0 ? (
          <p className="text-meta text-ink-muted">No se capturaron turnos en esta llamada.</p>
        ) : (
          <ol className="flex flex-col gap-xs">
            {transcript.map((turn, idx) => (
              <li key={idx} className="text-body">
                <span className="font-medium text-ink">
                  {turn.speaker === "advisor" ? "Asesor" : scenario.customerName}:{" "}
                </span>
                <span className="text-ink-muted">{turn.text}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}

export { ATC_RUBRIC_BY_ID };
