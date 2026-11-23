import "server-only";

import OpenAI, { APIConnectionTimeoutError, APIError, APIUserAbortError } from "openai";
import type { DecisionCreateParams } from "openai/resources/decisions";

import type { Persona } from "@/lib/domain/trainer";

import {
  COACH_INTEREST_LEVELS,
  COACH_MISSING_STEPS,
  COACH_OBJECTIONS,
  COACH_STAGES,
  type CoachMissingStep,
  type CoachObjection,
  type CoachSignals,
  type CoachStage,
  type CoachTurn,
} from "./types";

/**
 * Live coaching classifier: ONE OpenAI Decisions request with independent
 * questions (active objection, call stage, missing rubric steps, interest)
 * answered in parallel as typed values with probabilities. Nothing is
 * generated; `./select.ts` maps the answers onto approved playbook cards.
 *
 * Server-only: `OPENAI_API_KEY` never reaches the browser and is never logged.
 * Only the persona's PUBLIC fields are sent — never `persona.hidden`.
 */

/** The only model the Decisions API supports. */
export const COACH_MODEL = "gpt-6-luna";

/** A tip that arrives after the advisor already answered is useless: fail fast, never retry. */
const TIMEOUT_MS = 4_000;
/** Recent turns sent verbatim. */
const RECENT_TURNS = 12;
/** Older advisor lines are kept (trimmed) so "has not yet asked …" stays answerable. */
const EARLIER_LINE_CHARS = 200;

export type CoachFailure = "unavailable" | "upstream" | "timeout" | "invalid_response";

export class CoachError extends Error {
  constructor(
    readonly failure: CoachFailure,
    message: string,
    /** Upstream HTTP status, when there was one. */
    readonly status?: number,
  ) {
    super(message);
  }
}

export function coachConfigured(): boolean {
  return (process.env.OPENAI_API_KEY?.trim() ?? "") !== "";
}

/** What the classifier may know about the prospect: the public face only. */
export type CoachPersonaContext = Pick<Persona, "name" | "archetype" | "attitude" | "publicContext" | "difficulty">;

/** Explicit allowlist of fields; `hidden` is never read. */
export function personaContext(persona: Persona): CoachPersonaContext {
  return {
    name: persona.name,
    archetype: persona.archetype,
    attitude: persona.attitude,
    publicContext: persona.publicContext,
    difficulty: persona.difficulty,
  };
}

function speaker(turn: CoachTurn): string {
  return turn.role === "advisor" ? "Asesor" : "Cliente";
}

/** The evidence every question is answered against. */
export function buildCoachInput(turns: readonly CoachTurn[], persona: CoachPersonaContext): string {
  const recent = turns.slice(-RECENT_TURNS);
  const earlier = turns
    .slice(0, Math.max(0, turns.length - RECENT_TURNS))
    .filter((turn) => turn.role === "advisor")
    .map((turn) => `- ${turn.text.length > EARLIER_LINE_CHARS ? `${turn.text.slice(0, EARLIER_LINE_CHARS)}…` : turn.text}`);

  return [
    "Live sales practice call in Spanish (Peru). A WIN Internet sales advisor (\"Asesor\", fiber-to-the-home ISP) is calling a prospect (\"Cliente\"). Judge the situation as of the LAST turn.",
    "",
    "Prospect public profile:",
    `- Nombre: ${persona.name}`,
    `- Arquetipo: ${persona.archetype}`,
    `- Actitud: ${persona.attitude}`,
    `- Contexto: ${persona.publicContext}`,
    `- Dificultad: ${persona.difficulty}`,
    ...(earlier.length === 0 ? [] : ["", "Earlier advisor lines (older turns; prospect lines omitted):", ...earlier]),
    "",
    "Recent conversation (oldest to newest):",
    ...recent.map((turn) => `${speaker(turn)}: ${turn.text}`),
  ].join("\n");
}

const OBJECTION_DESCRIPTIONS: Record<CoachObjection, string> = {
  precio: "Price: too expensive, distrusts that the price will go up later, wants a discount, compares with what they pay today.",
  competidor:
    "Competitor: cites their current or another provider (Movistar, Claro, Entel, Bitel…) as a reason not to switch, or says their provider will improve the offer.",
  cobertura: "Coverage: doubts WIN reaches their address or area, or whether it is real fiber at their home.",
  lo_voy_a_pensar: "Postpones: wants to think it over, consult their partner or family, be called later, not now.",
  velocidad: "Speed: doubts speed or stability is enough for their use (work from home, gaming, streaming, many devices).",
  soporte: "Support: distrusts customer service or technical support, past outages, bad call-center experience.",
  contrato_permanencia: "Contract: worries about contract term, lock-in period, penalties or cancelling.",
  instalacion: "Installation: worries about installation cost, date, waiting time or works at home.",
  ninguna: "None: the customer's latest turns raise no objection (greeting, neutral questions, giving information, agreeing), or it was already resolved.",
};

const STAGE_DESCRIPTIONS: Record<CoachStage, string> = {
  apertura: "Opening: greeting and introductions; needs have not been explored yet.",
  descubrimiento: "Discovery: the advisor asks (or should be asking) about household usage, people, devices, current provider, pain points.",
  oferta: "Offer: the advisor recommends or explains a plan, its price or its benefits.",
  manejo_objeciones: "Objection handling: the customer pushes back and the advisor is responding to it.",
  cierre: "Close: asking for the sale, scheduling installation, collecting details, or agreeing a concrete next step.",
};

const MISSING_STEP_INSTRUCTIONS: Record<CoachMissingStep, string> = {
  opening_missing:
    "Across the whole transcript, the advisor has NOT yet introduced themselves (their name or WIN) and stated the reason for the call.",
  discovery_missing:
    "Across the whole transcript, the advisor has NOT yet asked any question about the customer's needs: who uses the internet at home, for what, devices, current provider or what bothers them about it.",
  coverage_missing:
    "Across the whole transcript, the advisor has NOT yet asked for the customer's address or validated fiber coverage at their home.",
  benefit_missing:
    "The advisor has already presented plan features (speed, Mbps, price) but has NOT connected them to a concrete benefit for this customer's stated needs. False if no plan has been presented yet.",
  close_missing:
    "Across the whole transcript, the advisor has NOT yet asked for the sale, tried a trial close, or proposed a concrete next step (installation date, callback time or channel).",
};

const INTEREST_DESCRIPTIONS = [
  "Rejects or is disengaged; wants to end the call.",
  "Listens but is skeptical or noncommittal.",
  "Asks about details, price or installation; open to the offer.",
  "Signals they want to buy or asks how to proceed.",
] as const;

type Question =
  | DecisionCreateParams.QuestionParamPredicate
  | DecisionCreateParams.QuestionParamChoice
  | DecisionCreateParams.QuestionParamScore;

export function coachQuestions(): Question[] {
  return [
    {
      type: "choice",
      name: "objection",
      instructions:
        "Which objection is the customer raising in their most recent turns that the advisor still has to handle? Choose 'ninguna' if there is none.",
      choices: COACH_OBJECTIONS.map((value) => ({ value, description: OBJECTION_DESCRIPTIONS[value] })),
    },
    {
      type: "choice",
      name: "stage",
      instructions: "At which stage of a sales call is the conversation right now, judging by the last few turns?",
      choices: COACH_STAGES.map((value) => ({ value, description: STAGE_DESCRIPTIONS[value] })),
    },
    ...COACH_MISSING_STEPS.map((name): Question => ({ type: "predicate", name, instructions: MISSING_STEP_INSTRUCTIONS[name] })),
    {
      type: "predicate",
      name: "objection_insists",
      instructions:
        "In their latest turn the customer repeats an objection they already raised earlier in this call, after the advisor had already answered it once.",
    },
    {
      type: "score",
      name: "interest",
      instructions: "How interested is the customer in contracting WIN right now, judging mostly by their latest turns?",
      levels: COACH_INTEREST_LEVELS.map((label, index) => ({ label, description: INTEREST_DESCRIPTIONS[index] })),
    },
  ];
}

let cachedClient: { key: string; client: OpenAI } | undefined;

function clientFor(apiKey: string): OpenAI {
  if (cachedClient?.key !== apiKey) {
    cachedClient = { key: apiKey, client: new OpenAI({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS }) };
  }
  return cachedClient.client;
}

type Answer = Awaited<ReturnType<OpenAI["decisions"]["create"]>>["answers"][number];

function oneOf<T extends string>(value: unknown, values: readonly T[]): T | undefined {
  return values.find((candidate) => candidate === value);
}

function clamp01(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

/** Typed answers → signals. A refusal or an unexpected value degrades to "no signal", never to a guess. */
export function signalsFromAnswers(answers: readonly Answer[]): CoachSignals {
  const byName = new Map(answers.map((answer) => [answer.name, answer]));

  const objectionAnswer = byName.get("objection");
  const objection = objectionAnswer?.type === "choice" ? oneOf(objectionAnswer.choice, COACH_OBJECTIONS) : undefined;

  const stageAnswer = byName.get("stage");
  const stage = stageAnswer?.type === "choice" ? oneOf(stageAnswer.choice, COACH_STAGES) : undefined;

  const interestAnswer = byName.get("interest");
  const interest =
    interestAnswer?.type === "score" && Number.isFinite(interestAnswer.score)
      ? Math.max(0, Math.min(COACH_INTEREST_LEVELS.length - 1, interestAnswer.score))
      : null;

  const probability = (name: string): number => {
    const answer = byName.get(name);
    return answer?.type === "predicate" ? clamp01(answer.probability) : 0;
  };

  if (objection === undefined && stage === undefined && interest === null) {
    throw new CoachError("invalid_response", "Decisions returned no usable answer");
  }

  return {
    objection: objection ?? "ninguna",
    objectionConfidence: objection === undefined || objectionAnswer?.type !== "choice" ? 0 : clamp01(objectionAnswer.confidence),
    stage: stage ?? null,
    stageConfidence: stage === undefined || stageAnswer?.type !== "choice" ? 0 : clamp01(stageAnswer.confidence),
    interest,
    missingProbabilities: Object.fromEntries(COACH_MISSING_STEPS.map((step) => [step, probability(step)])) as Record<
      CoachMissingStep,
      number
    >,
    insistProbability: probability("objection_insists"),
  };
}

export type CoachSignalsResult = { signals: CoachSignals; latencyMs: number; model: string };

/**
 * Classifies the live situation. ~4 s timeout, no retry: a stale tip is worse
 * than none. `signal` lets the caller abort when the browser goes away.
 */
export async function getCoachSignals(
  { turns, persona }: { turns: readonly CoachTurn[]; persona: CoachPersonaContext },
  signal?: AbortSignal,
): Promise<CoachSignalsResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (apiKey === undefined || apiKey === "") throw new CoachError("unavailable", "OPENAI_API_KEY is not configured");

  const started = Date.now();
  try {
    const decision = await clientFor(apiKey).decisions.create(
      { model: COACH_MODEL, input: buildCoachInput(turns, persona), questions: coachQuestions() },
      { signal, timeout: TIMEOUT_MS, maxRetries: 0 },
    );
    const latencyMs = Date.now() - started;
    return { signals: signalsFromAnswers(decision.answers), latencyMs, model: decision.model || COACH_MODEL };
  } catch (error) {
    if (error instanceof CoachError) throw error;
    if (error instanceof APIConnectionTimeoutError) throw new CoachError("timeout", "Decisions timed out");
    if (error instanceof APIUserAbortError) throw new CoachError("timeout", "Decisions request aborted");
    // Status only: the upstream error body is never propagated or logged.
    if (error instanceof APIError) throw new CoachError("upstream", "Decisions request failed", error.status);
    throw new CoachError("upstream", "Network error reaching OpenAI");
  }
}
