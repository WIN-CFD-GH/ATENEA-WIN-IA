import "server-only";

import OpenAI, { APIConnectionTimeoutError, APIError, APIUserAbortError } from "openai";

import { openRouterReferer } from "@/lib/openrouter";

import { responseSchema, systemPrompt, userPrompt } from "./prompt";
import type { EvaluationRequest, TranscriptEvaluation } from "./types";
import { InvalidEvaluation, parseModelJson, validateEvaluation } from "./validate";

/**
 * The shared AI evaluator: evaluates a sales-call transcript against `RUBRIC`
 * using OpenAI GPT (`OPENAI_API_KEY`) as primary engine (with OpenRouter fallback).
 * Server-only — API keys never reach the browser and are never logged.
 */

export const DEFAULT_OPENAI_EVALUATOR_MODEL = "gpt-4o-mini";
export const DEFAULT_EVALUATOR_MODEL = "google/gemini-3.7-flash";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const DEADLINE_MS = 45_000;
/** A retry is only worth it with this much of the deadline left. */
const MIN_RETRY_BUDGET_MS = 12_000;
const RETRY_DELAY_MS = 800;
const MAX_OUTPUT_TOKENS = 4_000;

export type EvaluatorFailure = "unavailable" | "upstream" | "timeout" | "invalid_response";

export class EvaluatorError extends Error {
  constructor(
    readonly failure: EvaluatorFailure,
    message: string,
    /** Upstream HTTP status, when there was one. */
    readonly status?: number,
  ) {
    super(message);
  }
}

export function openAiEvaluatorModel(): string {
  const override = process.env.OPENAI_EVALUATOR_MODEL?.trim();
  return override === undefined || override === "" ? DEFAULT_OPENAI_EVALUATOR_MODEL : override;
}

export function evaluatorModel(): string {
  const override = process.env.OPENROUTER_MODEL?.trim();
  return override === undefined || override === "" ? DEFAULT_EVALUATOR_MODEL : override;
}

/**
 * Reasoning effort sent to OpenRouter; override with `OPENROUTER_REASONING_EFFORT`.
 * Without a cap the model's default thinking made latency swing from ~20 s to 45 s+.
 */
export function evaluatorReasoningEffort(): string {
  const override = process.env.OPENROUTER_REASONING_EFFORT?.trim();
  return override === undefined || override === "" ? "low" : override;
}

export function evaluatorConfigured(): boolean {
  const openAiKey = process.env.OPENAI_API_KEY?.trim() ?? "";
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() ?? "";
  return openAiKey !== "" || openRouterKey !== "";
}

type ChatCompletion = {
  model?: unknown;
  choices?: { message?: { content?: unknown }; finish_reason?: unknown }[];
};

function retryable(status: number): boolean {
  return status === 429 || status >= 500;
}

async function callOpenRouter(apiKey: string, model: string, request: EvaluationRequest, signal: AbortSignal): Promise<ChatCompletion> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    signal,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": openRouterReferer(),
      "X-Title": "GW-G4 Demo",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: MAX_OUTPUT_TOKENS,
      messages: [
        { role: "system", content: systemPrompt(request.context) },
        { role: "user", content: userPrompt(request.turns, request.context) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "win_rubric_evaluation", strict: true, schema: responseSchema() },
      },
      // Cap thinking for predictable latency; reasoning text is not needed in the reply.
      reasoning: { effort: evaluatorReasoningEffort(), exclude: true },
      // Route only to providers that honour the JSON schema.
      provider: { require_parameters: true },
    }),
  });
  if (!response.ok) {
    // The upstream body is discarded on purpose: only the status travels on.
    await response.body?.cancel().catch(() => undefined);
    throw new EvaluatorError("upstream", `OpenRouter responded ${response.status}`, response.status);
  }
  return (await response.json()) as ChatCompletion;
}

function contentOf(completion: ChatCompletion): string {
  const content = completion.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new InvalidEvaluation("Invalid evaluator response: empty content");
  }
  return content;
}

/**
 * Scores the transcript. Deadline ~45 s overall; one retry on 429/5xx, a
 * network error or an unusable response, if enough of the deadline is left.
 */
async function callOpenAi(apiKey: string, model: string, request: EvaluationRequest, signal: AbortSignal): Promise<ChatCompletion> {
  const client = new OpenAI({ apiKey, maxRetries: 0, timeout: DEADLINE_MS });
  try {
    const completion = await client.chat.completions.create(
      {
        model,
        temperature: 0.2,
        max_tokens: MAX_OUTPUT_TOKENS,
        messages: [
          { role: "system", content: systemPrompt(request.context) },
          { role: "user", content: userPrompt(request.turns, request.context) },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "win_rubric_evaluation",
            strict: true,
            schema: responseSchema() as Record<string, unknown>,
          },
        },
      },
      { signal, timeout: DEADLINE_MS, maxRetries: 0 },
    );
    return completion as unknown as ChatCompletion;
  } catch (error) {
    if (error instanceof APIConnectionTimeoutError || error instanceof APIUserAbortError) {
      throw new EvaluatorError("timeout", "OpenAI evaluator timed out");
    }
    if (error instanceof APIError) {
      throw new EvaluatorError("upstream", `OpenAI responded ${error.status ?? "?"}`, error.status);
    }
    throw new EvaluatorError("upstream", "OpenAI request failed");
  }
}

export async function evaluateTranscript(request: EvaluationRequest): Promise<TranscriptEvaluation> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  const useOpenAi = Boolean(openAiKey);

  if (!openAiKey && !openRouterKey) {
    throw new EvaluatorError("unavailable", "OPENAI_API_KEY is not configured");
  }

  const model = useOpenAi ? openAiEvaluatorModel() : evaluatorModel();
  const started = Date.now();
  const deadline = AbortSignal.timeout(DEADLINE_MS);

  let lastError: EvaluatorError | undefined;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const completion = useOpenAi
        ? await callOpenAi(openAiKey as string, model, request, deadline)
        : await callOpenRouter(openRouterKey as string, model, request, deadline);
      const validated = validateEvaluation(parseModelJson(contentOf(completion)), request.turns);
      return {
        ...validated,
        model: typeof completion.model === "string" && completion.model !== "" ? completion.model : model,
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      if (deadline.aborted) throw new EvaluatorError("timeout", "Evaluator deadline exceeded");
      if (error instanceof EvaluatorError) {
        if (error.status === undefined || !retryable(error.status)) throw error;
        lastError = error;
      } else if (error instanceof InvalidEvaluation) {
        lastError = new EvaluatorError("invalid_response", error.message);
      } else {
        lastError = new EvaluatorError("upstream", "Network error reaching evaluator provider");
      }
    }
    if (DEADLINE_MS - (Date.now() - started) < MIN_RETRY_BUDGET_MS) break;
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  }
  throw lastError ?? new EvaluatorError("upstream", "Evaluator failed");
}
