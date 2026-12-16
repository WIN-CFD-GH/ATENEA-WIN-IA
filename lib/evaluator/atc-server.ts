import "server-only";

import OpenAI, { APIConnectionTimeoutError, APIError, APIUserAbortError } from "openai";

import { ATC_RUBRIC, ATC_RUBRIC_NAME, atcWeightedScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome } from "@/lib/domain/atc-trainer";
import { openRouterReferer } from "@/lib/openrouter";

import { loadAtcCrossSellingManual, loadAtcProcessManuals } from "./atc-manuals";
import type { AtcEvaluationRequest, AtcTranscriptEvaluation, EvaluatedAtcCriterion } from "./atc-types";
import {
  DEFAULT_EVALUATOR_MODEL,
  EvaluatorError,
  evaluatorModel,
  evaluatorReasoningEffort,
  openAiEvaluatorModel,
} from "./server";
import { NO_VERIFIED_QUOTE, type EvaluatorTurn } from "./types";
import { cleanQuote, quoteInTranscript } from "./validate";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const DEADLINE_MS = 45_000;
const MAX_OUTPUT_TOKENS = 4_000;

const ATC_OUTCOMES: readonly AtcOutcome[] = ["resolved", "transferred", "unresolved"];

function buildSystemPrompt(
  scenarioId: string,
  scenarioTitle: string,
  customerName: string,
  greetingStartSec?: number | null,
): string {
  const rubricSection = ATC_RUBRIC.map(
    (c) => `- ${c.id} · ${c.label} (peso ${c.weight}%): ${c.description} Qué buscar: ${c.lookFor.join("; ")}.`,
  ).join("\n");
  const manuals = loadAtcProcessManuals(scenarioId);
  const crossManual = loadAtcCrossSellingManual();
  const greetingMeasurementNote =
    typeof greetingStartSec === "number" && Number.isFinite(greetingStartSec)
      ? `- Dato medido en vivo: el asesor INICIÓ su saludo a los ${greetingStartSec.toFixed(1)} s desde que se estableció la llamada (${greetingStartSec <= 4 ? "DENTRO del margen de 4 s — NO penalices por tiempo de saludo" : "fuera del margen de 4 s para iniciar el saludo"}).`
      : "- Si no se reporta tiempo exacto de inicio de saludo en vivo, NO asumas ni inventes retraso en el inicio del saludo; evalúa únicamente el protocolo y la personalización observables en la transcripción.";

  return [
    "Eres el auditor de calidad de Atención al Cliente (ATC) de WIN Internet (Perú, fibra óptica FTTH).",
    `Evalúas una práctica de llamada entrante (inbound) donde el cliente (${customerName}) llamó por «${scenarioTitle}» con hostilidad progresiva (Nivel 1 a 5).`,
    `Aplica la rúbrica oficial «${ATC_RUBRIC_NAME}» cruzándola estrictamente con los pasos obligatorios del manual de esta casuística:`,
    rubricSection,
    "",
    "Reglas obligatorias de precisión evaluativa (RFC-0055):",
    "- Criterio `greeting` (Saludo): los 4 segundos corresponden únicamente al tiempo máximo para INICIAR el saludo desde que conecta la llamada. NO penalices si el saludo completo dura más de 4 segundos mientras haya iniciado dentro de los primeros 4 segundos.",
    greetingMeasurementNote,
    "- Criterio `hold_times` (Tiempos de espera y fluidez): diferencia entre una espera necesaria y correctamente comunicada (avisa antes de validar, indica motivo y agradece al retomar) y una espera injustificada o silencio abrupto. NO penalices automáticamente por una espera inferior a 60 segundos (si el asesor valida en menos tiempo gestionándola bien, es correcto). La recomendación formativa de considerar ~1 minuto para verificaciones en asesores nuevos NO es una regla obligatoria de penalización.",
    "- Precisión de transcripciones: NUNCA inventes ni reconstruyas contenido que no pueda verificarse en la transcripción. Si un segmento luce cortado, fragmentado, repetido, incompleto o afectado por ruido ambiental/ASR (baja confianza), considéralo no verificable y NO apliques penalizaciones automáticas basadas únicamente en ese segmento.",
    "",
    "Reglas de cruce Proceso × Pauta de Calidad:",
    "- Si el asesor omite pasos obligatorios del manual de la casuística (saludo 3 pasos, validación Titular/Tercero, token 6 dígitos, descartes técnicos, plazos/SLA, códigos CRM/SAR o cierre/encuesta), DEBE perder puntaje en los criterios correspondientes (`validation`, `knowledge_speech`, `identification`, `closing_survey`).",
    "- Regla de Cross Selling (Pauta de Calidad ATC + PR.ATCVOZ.007): SOLO si el asesor brindó solución en la llamada (nunca en quejas sin resolver ni bajas no contenidas), debe ofrecer un Cross/Upselling acorde a la necesidad (DGO/WINTV/Paramount+/Universal+, Mesh/Winbox, Kit WiFi Pro, Plan Gamer o FonoWIN) y rebatir hasta 2 veces ante negativa. Penaliza en `knowledge_speech` / `closing_survey` si correspondía ofrecer y no lo hizo o rebatió solo 1 vez.",
    ...(manuals === ""
      ? []
      : ["", "Manual del proceso de esta casuística:", manuals]),
    ...(crossManual === ""
      ? []
      : ["", "Referencia Cross Selling (PR.ATCVOZ.007):", crossManual]),
    "",
    "Escala (entero 0–100): 85–100 destacado; 65–84 competente; 50–64 en desarrollo; 31–49 crítico; 0–30 ausente o falta grave.",
    "Reglas:",
    "1. criteria.<id>.evidenceQuote: copia TEXTUAL de un fragmento de un solo turno del asesor (máx. 200 caracteres), o cadena vacía.",
    "2. criteria.<id>.suggestion: una línea «En lugar de X, prueba Y» concreta para esta llamada.",
    "3. outcome: \"resolved\" si atendió la gestión y derivó a encuesta; \"transferred\" si derivó al área correspondiente; \"unresolved\" si cortó sin solución.",
    "4. summary: máximo 3 líneas en español describiendo el manejo del protocolo ATC y del nivel de hostilidad.",
    "Responde únicamente con el JSON del esquema.",
  ].join("\n");
}

function buildSchema(): Record<string, unknown> {
  const criterionSchema = {
    type: "object",
    additionalProperties: false,
    required: ["score", "evidenceQuote", "suggestion"],
    properties: {
      score: { type: "integer" },
      evidenceQuote: { type: "string" },
      suggestion: { type: "string" },
    },
  };

  return {
    type: "object",
    additionalProperties: false,
    required: ["criteria", "outcome", "summary"],
    properties: {
      criteria: {
        type: "object",
        additionalProperties: false,
        required: ATC_RUBRIC.map((c) => c.id),
        properties: Object.fromEntries(ATC_RUBRIC.map((c) => [c.id, criterionSchema])),
      },
      outcome: { type: "string", enum: [...ATC_OUTCOMES] },
      summary: { type: "string" },
    },
  };
}

export async function evaluateAtcTranscript(request: AtcEvaluationRequest): Promise<AtcTranscriptEvaluation> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  const useOpenAi = Boolean(openAiKey);

  if (!openAiKey && !openRouterKey) {
    throw new EvaluatorError("unavailable", "OPENAI_API_KEY is not configured.");
  }

  const model = useOpenAi ? openAiEvaluatorModel() : (evaluatorModel() || DEFAULT_EVALUATOR_MODEL);
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEADLINE_MS);

  const transcript = request.turns
    .map((t: EvaluatorTurn, idx: number) => `[${idx + 1}] ${t.role === "advisor" ? "Asesor" : "Cliente"}: ${t.text}`)
    .join("\n");

  const systemContent = buildSystemPrompt(
    request.context.scenarioId,
    request.context.scenarioTitle,
    request.context.customerName,
    request.context.greetingStartSec,
  );
  const userContent = `Transcripción:\n<transcripcion>\n${transcript}\n</transcripcion>`;

  try {
    let responseModel = model;
    let content: string | null | undefined;

    if (useOpenAi) {
      const client = new OpenAI({ apiKey: openAiKey, maxRetries: 0, timeout: DEADLINE_MS });
      try {
        const completion = await client.chat.completions.create(
          {
            model,
            temperature: 0.2,
            max_tokens: MAX_OUTPUT_TOKENS,
            messages: [
              { role: "system", content: systemContent },
              { role: "user", content: userContent },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "win_atc_rubric_evaluation",
                strict: true,
                schema: buildSchema() as Record<string, unknown>,
              },
            },
          },
          { signal: controller.signal, timeout: DEADLINE_MS, maxRetries: 0 },
        );
        responseModel = completion.model || model;
        content = completion.choices?.[0]?.message?.content;
      } catch (err) {
        if (err instanceof APIConnectionTimeoutError || err instanceof APIUserAbortError) {
          throw new EvaluatorError("timeout", "ATC OpenAI evaluator timed out.");
        }
        if (err instanceof APIError) {
          throw new EvaluatorError("upstream", `OpenAI HTTP ${err.status ?? "?"}`, err.status);
        }
        throw new EvaluatorError("upstream", "OpenAI ATC evaluation failed.");
      }
    } else {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        signal: controller.signal,
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": openRouterReferer(),
          "X-Title": "GW-G4 Demo ATC",
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: MAX_OUTPUT_TOKENS,
          messages: [
            { role: "system", content: systemContent },
            { role: "user", content: userContent },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: "win_atc_rubric_evaluation", strict: true, schema: buildSchema() },
          },
          reasoning: { effort: evaluatorReasoningEffort(), exclude: true },
        }),
      });

      if (!response.ok) {
        throw new EvaluatorError("upstream", `OpenRouter HTTP ${response.status}`, response.status);
      }

      const payload = (await response.json()) as {
        model?: string;
        choices?: { message?: { content?: string } }[];
      };
      responseModel = payload.model ?? model;
      content = payload.choices?.[0]?.message?.content;
    }

    if (typeof content !== "string" || content.trim() === "") {
      throw new EvaluatorError("invalid_response", "Missing evaluation content.");
    }

    const parsed = JSON.parse(content) as {
      criteria?: Record<string, { score?: number; evidenceQuote?: string; suggestion?: string }>;
      outcome?: AtcOutcome;
      summary?: string;
    };

    let droppedQuotes = 0;
    const criteria: EvaluatedAtcCriterion[] = ATC_RUBRIC.map((criterion) => {
      const item = parsed.criteria?.[criterion.id];
      const rawScore = typeof item?.score === "number" ? item.score : 50;
      const score = Math.round(Math.max(0, Math.min(100, rawScore)));
      const rawQuote = typeof item?.evidenceQuote === "string" ? cleanQuote(item.evidenceQuote) : "";
      const advisorTurns = request.turns.filter((t) => t.role === "advisor");
      const verified = rawQuote !== "" && quoteInTranscript(rawQuote, advisorTurns);
      if (rawQuote !== "" && !verified) droppedQuotes += 1;
      return {
        criterionId: criterion.id,
        score,
        evidence: verified ? rawQuote : NO_VERIFIED_QUOTE,
        evidenceVerified: verified,
        suggestion:
          typeof item?.suggestion === "string" && item.suggestion.trim() !== ""
            ? item.suggestion.trim()
            : `En lugar de omitir «${criterion.shortLabel}», aplica el speech oficial del protocolo.`,
      };
    });

    const outcome: AtcOutcome = ATC_OUTCOMES.includes(parsed.outcome as AtcOutcome)
      ? (parsed.outcome as AtcOutcome)
      : "resolved";

    return {
      model: responseModel,
      criteria,
      total: atcWeightedScore(criteria),
      outcome,
      summary: typeof parsed.summary === "string" ? parsed.summary.trim() : "",
      droppedQuotes,
      latencyMs: Date.now() - started,
    };
  } catch (error) {
    if (error instanceof EvaluatorError) throw error;
    if (controller.signal.aborted) {
      throw new EvaluatorError("timeout", "ATC evaluator timed out.");
    }
    throw new EvaluatorError("invalid_response", "Failed to parse ATC evaluation.");
  } finally {
    clearTimeout(timer);
  }
}
