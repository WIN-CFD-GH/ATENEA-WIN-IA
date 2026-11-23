"use client";

import { ClipboardPaste, Sparkles } from "lucide-react";
import { useState } from "react";

import {
  EvaluatingIndicator,
  EvaluationOutcome,
  EvaluationSummary,
  EvaluatorSourceBadge,
} from "@/components/evaluator/evaluation-panels";
import { useLiveEvaluation } from "@/components/evaluator/use-live-evaluation";
import { RubricScorecard } from "@/components/shared/rubric-scorecard";
import { SameRubricChip } from "@/components/shared/domain-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { parseTranscript } from "@/lib/evaluator/transcript";
import { EVALUATION_LIMITS } from "@/lib/evaluator/types";

/** A fictional call written for the demo, so the panel can be tried in one click. */
const SAMPLE = `Asesor: Buenos días, ¿hablo con el señor Martín Salas? Le saluda Andrea Vílchez, de WIN Internet. Lo llamo por la consulta que dejó en nuestra web, ¿tiene dos minutos?
Cliente: Sí, dígame, pero rápido que estoy saliendo.
Asesor: Claro, seré breve. ¿Qué internet tiene hoy y cómo le va?
Cliente: Tengo Bitel, 80 megas. Pago 75 soles y en la noche se pone lento cuando mis hijos juegan en línea.
Asesor: Entiendo, la hora punta es justo cuando más lo usan. ¿Me confirma su dirección para validar la cobertura?
Cliente: Jirón Huáscar 512, en Jesús María.
Asesor: Perfecto, ahí tenemos fibra FTTH directo hasta su casa. Para juegos en línea le recomiendo WIN Fibra 600: baja latencia y 600 megas simétricos, a 85 soles los primeros seis meses.
Cliente: Es más de lo que pago ahora. No sé si vale la pena.
Asesor: Le entiendo. Por 10 soles más tendría más de siete veces la velocidad y sus hijos dejarían de tener cortes en la noche. ¿Qué es lo que más le preocupa?
Cliente: Que después suba el precio. Déjeme pensarlo.
Asesor: Es válido. El precio queda fijo 12 meses. ¿Le parece si le escribo por WhatsApp el jueves a las 7 de la noche, cuando esté en casa con su familia?
Cliente: Ya, el jueves está bien.`;

/**
 * Container: paste any transcript ("Asesor:" / "Cliente:") and score it with
 * the shared evaluator — the same pipeline as call detail and practice
 * reports, on data the demo has never seen.
 */
export function TranscriptAnalyzer() {
  const [text, setText] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);
  const { state, elapsedMs, run } = useLiveEvaluation();
  const loading = state.kind === "loading";

  const analyze = () => {
    const parsed = parseTranscript(text);
    if (!parsed.ok) {
      setParseError(parsed.message);
      return;
    }
    setParseError(null);
    void run({ turns: parsed.turns, context: { kind: "real" } });
  };

  return (
    <div className="flex flex-col gap-xl">
      <Card
        eyebrow="Pruébalo con datos nuevos"
        title="Analizar transcripción"
        description="Pega una llamada, una línea por intervención, empezando con «Asesor:» o «Cliente:». El evaluador IA la puntúa con la misma rúbrica que las llamadas y las prácticas."
        action={<SameRubricChip />}
      >
        <label className="flex flex-col gap-2xs">
          <span className="sr-only">Transcripción</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            maxLength={EVALUATION_LIMITS.maxChars}
            placeholder={"Asesor: Buenas tardes, le saluda…\nCliente: Sí, dígame…"}
            className="min-h-[200px] w-full resize-y rounded-panel border border-line-strong bg-white px-md py-sm text-label leading-snug"
          />
          <span className="text-micro text-ink-muted tabular-nums">
            {text.length.toLocaleString("es-PE")} / {EVALUATION_LIMITS.maxChars.toLocaleString("es-PE")} caracteres · se envía al
            evaluador IA solo al pulsar «Analizar»
          </span>
        </label>
        {parseError === null ? null : (
          <Notice tone="note" title="Revisa el formato">
            {parseError}
          </Notice>
        )}
        <div className="flex flex-wrap items-center gap-sm">
          <Button onClick={analyze} disabled={loading || text.trim() === ""} icon={<Sparkles aria-hidden="true" className="size-4" />}>
            {loading ? "Analizando…" : "Analizar transcripción"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setText(SAMPLE);
              setParseError(null);
            }}
            icon={<ClipboardPaste aria-hidden="true" className="size-4" />}
          >
            Cargar ejemplo
          </Button>
        </div>
        {state.kind === "loading" ? <EvaluatingIndicator elapsedMs={elapsedMs} /> : null}
        {state.kind === "error" ? (
          <Notice tone="note" title={state.reason === "unavailable" ? "Evaluador IA no disponible" : "No se pudo analizar"}>
            {state.message}
          </Notice>
        ) : null}
      </Card>

      {state.kind === "done" ? (
        <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-xl max-[1180px]:grid-cols-1">
          <Card eyebrow="Rúbrica comercial" title="Evaluación criterio por criterio" action={<EvaluatorSourceBadge model={state.evaluation.model} />}>
            <RubricScorecard scores={state.evaluation.criteria} evidenceLabel="Evidencia de la transcripción" />
          </Card>
          <div className="flex min-w-0 flex-col gap-xl">
            <Card tone="focal" eyebrow="Resumen del evaluador IA" title="Qué pasó en la llamada">
              <EvaluationSummary evaluation={state.evaluation} />
            </Card>
            <Card eyebrow="Resultado" title="Lo que dijo el cliente">
              <EvaluationOutcome evaluation={state.evaluation} />
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
