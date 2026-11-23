import type { InterestLevel } from "@/lib/domain/calls";
import { RUBRIC, weightedScore } from "@/lib/domain/rubric";

import { NONE } from "./prompt";
import {
  EVALUATION_LIMITS,
  EVALUATOR_INTEREST_LEVELS,
  EVALUATOR_LOSS_REASONS,
  EVALUATOR_OBJECTIONS,
  EVALUATOR_OUTCOMES,
  NO_VERIFIED_QUOTE,
  type EvaluatedCriterion,
  type EvaluatedObjection,
  type EvaluationContext,
  type EvaluationRequest,
  type EvaluatorLossReason,
  type EvaluatorTurn,
  type TranscriptEvaluation,
} from "./types";

/**
 * Hand-written runtime guards: the request the route accepts and the JSON the
 * model returns. Every quote is checked against the transcript; one the
 * transcript cannot back is dropped, never shown as evidence.
 */

// ------------------------------------------------------------------ request

export type RequestCheck = { ok: true; request: EvaluationRequest } | { ok: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalText(value: unknown): string | undefined | false {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") return false;
  const text = value.trim();
  if (text.length > EVALUATION_LIMITS.maxContextChars) return false;
  return text === "" ? undefined : text;
}

export function checkRequest(body: unknown): RequestCheck {
  if (!isRecord(body)) return { ok: false, message: "Se esperaba un objeto JSON con «turns» y «context»." };
  const { turns, context } = body;
  if (!Array.isArray(turns) || turns.length === 0) return { ok: false, message: "«turns» debe ser una lista con al menos un turno." };
  if (turns.length > EVALUATION_LIMITS.maxTurns) {
    return { ok: false, message: `La transcripción supera el máximo de ${EVALUATION_LIMITS.maxTurns} turnos.` };
  }
  const clean: EvaluatorTurn[] = [];
  let chars = 0;
  for (const turn of turns) {
    if (!isRecord(turn) || (turn.role !== "advisor" && turn.role !== "customer") || typeof turn.text !== "string") {
      return { ok: false, message: "Cada turno debe tener «role» (advisor | customer) y «text»." };
    }
    const text = turn.text.trim();
    if (text === "") continue;
    if (text.length > EVALUATION_LIMITS.maxTurnChars) {
      return { ok: false, message: `Un turno supera los ${EVALUATION_LIMITS.maxTurnChars} caracteres.` };
    }
    chars += text.length;
    clean.push({ role: turn.role, text });
  }
  if (chars > EVALUATION_LIMITS.maxChars) {
    return { ok: false, message: `La transcripción supera los ${EVALUATION_LIMITS.maxChars} caracteres.` };
  }
  if (!clean.some((turn) => turn.role === "advisor")) {
    return { ok: false, message: "Se necesita al menos un turno del asesor con texto." };
  }

  const rawContext = context === undefined ? { kind: "real" } : context;
  if (!isRecord(rawContext) || (rawContext.kind !== "real" && rawContext.kind !== "practice")) {
    return { ok: false, message: "«context.kind» debe ser «real» o «practice»." };
  }
  const personaName = optionalText(rawContext.personaName);
  const channel = optionalText(rawContext.channel);
  const plan = optionalText(rawContext.plan);
  if (personaName === false || channel === false || plan === false) {
    return { ok: false, message: `Los campos de contexto deben ser texto de hasta ${EVALUATION_LIMITS.maxContextChars} caracteres.` };
  }
  const cleanContext: EvaluationContext = { kind: rawContext.kind, personaName, channel, plan };
  return { ok: true, request: { turns: clean, context: cleanContext } };
}

// ------------------------------------------------------------------ quotes

/** Lowercase, no accents, letters and digits only, single spaces. */
export function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Strips what models tend to add around a quote: turn number, speaker label, quote marks, ellipses. */
export function cleanQuote(quote: string): string {
  return quote
    .trim()
    .replace(/^\[\d+\]\s*/, "")
    .replace(/^(asesor|cliente|advisor|customer)\s*:\s*/i, "")
    .replace(/^["“”«»'‘’]+|["“”«»'‘’]+$/g, "")
    .replace(/^(\.\.\.|…)\s*|\s*(\.\.\.|…)$/g, "")
    .trim();
}

const MIN_QUOTE_CHARS = 4;
const FUZZY_MIN_TOKENS = 4;
const FUZZY_MIN_SHARE = 0.85;

/**
 * True when the quote is found in a single turn: exactly after normalization
 * (fragments joined by "…" each in the same turn), or — for paraphrase-level
 * slips such as a dropped word — when ≥ 85 % of its words appear in that turn.
 */
export function quoteInTranscript(quote: string, turns: readonly EvaluatorTurn[]): boolean {
  const normalizedTurns = turns.map((turn) => normalizeForMatch(turn.text));
  const parts = quote
    .split(/\.\.\.|…/)
    .map(normalizeForMatch)
    .filter((part) => part.length >= MIN_QUOTE_CHARS);
  if (parts.length === 0) return false;
  if (normalizedTurns.some((turn) => parts.every((part) => turn.includes(part)))) return true;

  const tokens = normalizeForMatch(quote).split(" ");
  if (tokens.length < FUZZY_MIN_TOKENS) return false;
  return normalizedTurns.some((turn) => {
    const words = new Set(turn.split(" "));
    const found = tokens.filter((token) => words.has(token)).length;
    return found / tokens.length >= FUZZY_MIN_SHARE;
  });
}

type QuoteCheck = { quote: string | null; dropped: boolean };

function verifyQuote(raw: string, turns: readonly EvaluatorTurn[]): QuoteCheck {
  const quote = cleanQuote(raw);
  if (quote === "") return { quote: null, dropped: false };
  return quoteInTranscript(quote, turns) ? { quote, dropped: false } : { quote: null, dropped: true };
}

// ------------------------------------------------------------------ response

export class InvalidEvaluation extends Error {}

function fail(detail: string): never {
  throw new InvalidEvaluation(`Invalid evaluator response: ${detail}`);
}

function text(value: unknown, field: string): string {
  if (typeof value !== "string") fail(`${field} is not a string`);
  return value.trim();
}

function oneOf<T extends string>(value: unknown, values: readonly T[], field: string): T {
  const match = values.find((candidate) => candidate === value);
  if (match === undefined) fail(`${field} has an unexpected value`);
  return match;
}

/** Parses the model's message content; tolerates a ```json fence. */
export function parseModelJson(content: string): unknown {
  const unfenced = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(unfenced);
  } catch {
    fail("content is not JSON");
  }
}

export type ValidatedEvaluation = Omit<TranscriptEvaluation, "model" | "latencyMs">;

export function validateEvaluation(data: unknown, turns: readonly EvaluatorTurn[]): ValidatedEvaluation {
  if (!isRecord(data)) fail("root is not an object");
  const rawCriteria = data.criteria;
  if (!isRecord(rawCriteria)) fail("criteria is not an object");

  let droppedQuotes = 0;
  const criteria = RUBRIC.map((criterion): EvaluatedCriterion => {
    const item = rawCriteria[criterion.id];
    if (!isRecord(item)) fail(`criteria.${criterion.id} is missing`);
    const rawScore = typeof item.score === "string" ? Number.parseFloat(item.score) : item.score;
    if (typeof rawScore !== "number" || !Number.isFinite(rawScore)) fail(`criteria.${criterion.id}.score is not a number`);
    const evidence = verifyQuote(text(item.evidenceQuote, `criteria.${criterion.id}.evidenceQuote`), turns);
    if (evidence.dropped) droppedQuotes += 1;
    const suggestion = text(item.suggestion, `criteria.${criterion.id}.suggestion`);
    return {
      criterionId: criterion.id,
      score: Math.round(Math.max(0, Math.min(100, rawScore))),
      evidence: evidence.quote ?? NO_VERIFIED_QUOTE,
      evidenceVerified: evidence.quote !== null,
      suggestion: suggestion === "" ? `Refuerza: ${criterion.lookFor.join("; ")}.` : suggestion,
    };
  });

  const outcome = oneOf(data.outcome, EVALUATOR_OUTCOMES, "outcome");
  const outcomeQuote = verifyQuote(text(data.outcomeQuote, "outcomeQuote"), turns);
  if (outcomeQuote.dropped) droppedQuotes += 1;

  const rawLoss = oneOf(data.lossReason, [...EVALUATOR_LOSS_REASONS, NONE] as const, "lossReason");
  const lossReason: EvaluatorLossReason | null = rawLoss === NONE || outcome === "sale" ? null : rawLoss;

  if (!Array.isArray(data.objections)) fail("objections is not a list");
  const seen = new Set<string>();
  const objections: EvaluatedObjection[] = [];
  for (const raw of data.objections) {
    if (!isRecord(raw)) fail("objection is not an object");
    const kind = oneOf(raw.kind, EVALUATOR_OBJECTIONS, "objections.kind");
    const quote = verifyQuote(text(raw.quote, "objections.quote"), turns);
    if (quote.dropped) droppedQuotes += 1;
    if (seen.has(kind)) continue;
    seen.add(kind);
    objections.push({ kind, quote: quote.quote });
  }

  const competitor = text(data.competitorMentioned, "competitorMentioned");
  const interestLevel: InterestLevel = oneOf(data.interestLevel, EVALUATOR_INTEREST_LEVELS, "interestLevel");
  const summary = text(data.summary, "summary");
  if (summary === "") fail("summary is empty");

  return {
    criteria,
    total: weightedScore(criteria),
    outcome,
    outcomeQuote: outcomeQuote.quote,
    lossReason,
    objections,
    competitorMentioned: competitor === "" || competitor.toLowerCase() === NONE ? null : competitor,
    interestLevel,
    summary,
    droppedQuotes,
  };
}
