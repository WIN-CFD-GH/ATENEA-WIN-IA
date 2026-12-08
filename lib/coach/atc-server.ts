import "server-only";

import OpenAI, { APIConnectionTimeoutError, APIError, APIUserAbortError } from "openai";
import type { DecisionCreateParams } from "openai/resources/decisions";

import type { AtcScenario } from "@/lib/domain/atc-trainer";

import {
  ATC_COACH_MISSING_STEPS,
  ATC_COACH_SITUATION_LABELS,
  ATC_COACH_SITUATIONS,
  ATC_COACH_STAGE_LABELS,
  ATC_COACH_STAGES,
  ATC_HOSTILITY_LABELS,
  type AtcCoachMissingStep,
  type AtcCoachSignals,
  type CoachTurn,
} from "./atc-types";
import { COACH_MODEL, CoachError } from "./server";

const TIMEOUT_MS = 4_000;
const RECENT_TURNS = 12;
const EARLIER_LINE_CHARS = 200;

type Question = DecisionCreateParams["questions"][number];
type Answer = Awaited<ReturnType<OpenAI["decisions"]["create"]>>["answers"][number];

export type AtcScenarioContext = Pick<
  AtcScenario,
  "title" | "attitude" | "publicContext" | "protocolRef" | "requiresIdentityValidation" | "requiresToken" | "customerName"
>;

export function atcScenarioContext(scenario: AtcScenario): AtcScenarioContext {
  return {
    title: scenario.title,
    attitude: scenario.attitude,
    publicContext: scenario.publicContext,
    protocolRef: scenario.protocolRef,
    requiresIdentityValidation: scenario.requiresIdentityValidation,
    requiresToken: scenario.requiresToken,
    customerName: scenario.customerName,
  };
}

function buildAtcCoachInput(turns: readonly CoachTurn[], scenario: AtcScenarioContext): string {
  const recent = turns.slice(-RECENT_TURNS);
  const earlier = turns
    .slice(0, Math.max(0, turns.length - RECENT_TURNS))
    .filter((turn) => turn.role === "advisor")
    .map((turn) => `- ${turn.text.length > EARLIER_LINE_CHARS ? `${turn.text.slice(0, EARLIER_LINE_CHARS)}…` : turn.text}`);

  return [
    "Live INBOUND customer service (ATC) call in Spanish (Peru). A customer (\"Cliente\") called WIN Internet (fiber ISP) and is speaking with an advisor (\"Asesor\"). Judge the situation as of the LAST turn.",
    "",
    "Scenario:",
    `- Gestión: ${scenario.title}`,
    `- Cliente: ${scenario.customerName}`,
    `- Contexto: ${scenario.publicContext}`,
    `- Actitud: ${scenario.attitude}`,
    `- Requiere validación de identidad: ${scenario.requiresIdentityValidation ? "Sí" : "No"}`,
    `- Requiere token 6 dígitos: ${scenario.requiresToken ? "Sí" : "No"}`,
    ...(earlier.length > 0 ? ["", "Earlier advisor lines:", ...earlier] : []),
    "",
    "Recent turns (oldest first):",
    ...recent.map((turn) => `${turn.role === "advisor" ? "Asesor" : "Cliente"}: ${turn.text}`),
  ].join("\n");
}

function buildAtcQuestions(): Question[] {
  return [
    {
      type: "choice",
      name: "situation",
      instructions:
        "Pick the ONE active ATC protocol situation the advisor must handle right now after the customer's last turn, or 'ninguna' if the call is flowing normally.",
      choices: ATC_COACH_SITUATIONS.map((value) => ({ value, label: ATC_COACH_SITUATION_LABELS[value] })),
    },
    {
      type: "choice",
      name: "stage",
      instructions:
        "Pick the current stage of this inbound ATC call: saludo (opening <4s), sondeo_validacion (identifying request & identity), gestion_solucion (explaining/processing/hold), aseguramiento_cierre (closed check, Mi WIN, survey).",
      choices: ATC_COACH_STAGES.map((value) => ({ value, label: ATC_COACH_STAGE_LABELS[value] })),
    },
    {
      type: "score",
      name: "hostility",
      instructions: "Customer's current hostility level from Nivel 1 (calm) to Nivel 5 (critical).",
      levels: ATC_HOSTILITY_LABELS.map((label) => ({ label, description: label })),
    },
    ...ATC_COACH_MISSING_STEPS.map(
      (step): Question => ({
        type: "predicate",
        name: step,
        instructions: `Has the advisor NOT yet fulfilled "${step}" according to the WIN ATC protocol?`,
      }),
    ),
  ];
}

function oneOf<T extends string>(value: unknown, values: readonly T[]): T | undefined {
  return values.find((candidate) => candidate === value);
}

function clamp01(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

function parseAtcSignals(answers: readonly Answer[]): AtcCoachSignals {
  const byName = new Map(answers.map((answer) => [answer.name, answer]));

  const rawSit = byName.get("situation");
  const situation = rawSit?.type === "choice" ? oneOf(rawSit.choice, ATC_COACH_SITUATIONS) : undefined;

  const rawStage = byName.get("stage");
  const stage = rawStage?.type === "choice" ? oneOf(rawStage.choice, ATC_COACH_STAGES) : undefined;

  const rawHostility = byName.get("hostility");
  const hostility =
    rawHostility?.type === "score" && Number.isFinite(rawHostility.score)
      ? Math.max(0, Math.min(ATC_HOSTILITY_LABELS.length - 1, rawHostility.score))
      : null;

  const missingProbabilities = {} as Record<AtcCoachMissingStep, number>;
  for (const step of ATC_COACH_MISSING_STEPS) {
    const raw = byName.get(step);
    missingProbabilities[step] = raw?.type === "predicate" ? clamp01(raw.probability) : 0;
  }

  return {
    situation: situation ?? "ninguna",
    situationConfidence: situation === undefined || rawSit?.type !== "choice" ? 0 : clamp01(rawSit.confidence),
    stage: stage ?? null,
    stageConfidence: stage === undefined || rawStage?.type !== "choice" ? 0 : clamp01(rawStage.confidence),
    hostility,
    missingProbabilities,
  };
}

export async function getAtcCoachSignals(
  params: { turns: readonly CoachTurn[]; scenario: AtcScenarioContext },
  requestSignal?: AbortSignal,
): Promise<{ signals: AtcCoachSignals; latencyMs: number; model: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (apiKey === undefined || apiKey === "") throw new CoachError("unavailable", "OpenAI API key is not set.");

  const client = new OpenAI({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
  const input = buildAtcCoachInput(params.turns, params.scenario);
  const started = Date.now();

  try {
    const decision = await client.decisions.create(
      { model: COACH_MODEL, input, questions: buildAtcQuestions() },
      { signal: requestSignal, timeout: TIMEOUT_MS, maxRetries: 0 },
    );
    return {
      signals: parseAtcSignals(decision.answers),
      latencyMs: Date.now() - started,
      model: decision.model || COACH_MODEL,
    };
  } catch (error) {
    if (error instanceof CoachError) throw error;
    if (error instanceof APIConnectionTimeoutError || error instanceof APIUserAbortError) {
      throw new CoachError("timeout", "Coaching request timed out.");
    }
    if (error instanceof APIError) {
      throw new CoachError("upstream", `OpenAI Decisions HTTP ${error.status ?? "?"}`, error.status);
    }
    throw new CoachError("upstream", "OpenAI Decisions request failed.");
  }
}
