import type { ElevenLabs } from "@elevenlabs/elevenlabs-js";

import type { VoiceAnalysis, VoiceConversation, VoiceDataValue } from "@/lib/voice/types";
import { isKnownAgent, jsonError, upstreamError, voiceClient } from "@/lib/voice/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

const CONVERSATION_ID = /^[A-Za-z0-9_-]{6,128}$/;

function toDataValue(value: unknown): VoiceDataValue {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  return null;
}

function trimAnalysis(analysis: ElevenLabs.ConversationHistoryAnalysisCommonModel | undefined): VoiceAnalysis | null {
  if (analysis === undefined) return null;
  const criteria: VoiceAnalysis["criteria"] = {};
  for (const [id, item] of Object.entries(analysis.evaluationCriteriaResults ?? {})) {
    criteria[id] = { result: item.result, rationale: item.rationale };
  }
  const data: VoiceAnalysis["data"] = {};
  for (const [id, item] of Object.entries(analysis.dataCollectionResults ?? {})) {
    data[id] = { value: toDataValue(item.value), rationale: item.rationale };
  }
  return { criteria, data, summary: analysis.transcriptSummary ?? "" };
}

/**
 * GET /api/voice/conversations/:id → `{ status, transcript, analysis }`.
 * Reads a practice call server-side; only conversations of the demo's own
 * agents are returned.
 */
export async function GET(_request: Request, { params }: Params): Promise<Response> {
  const { id } = await params;
  if (!CONVERSATION_ID.test(id)) return jsonError(400, "invalid_id", "Identificador de conversación inválido.");
  const client = voiceClient();
  if (client === undefined) {
    return jsonError(503, "voice_not_configured", "La práctica por voz no está configurada en este entorno.");
  }

  try {
    const conversation = await client.conversationalAi.conversations.get(id);
    if (!isKnownAgent(conversation.agentId)) return jsonError(404, "not_found", "La conversación no existe.");
    // RFC-0055: Filtrar turnos vacíos y repeticiones consecutivas idénticas del mismo rol sin inventar texto.
    const transcript: VoiceConversation["transcript"] = [];
    for (const turn of conversation.transcript) {
      const text = turn.message?.trim();
      if (text === undefined || text === "") continue;
      const role: "advisor" | "persona" = turn.role === "user" ? "advisor" : "persona";
      const prev = transcript[transcript.length - 1];
      if (
        prev &&
        prev.role === role &&
        prev.text.toLowerCase() === text.toLowerCase() &&
        Math.abs((turn.timeInCallSecs ?? 0) - prev.at) <= 2
      ) {
        continue;
      }
      transcript.push({ role, text, at: turn.timeInCallSecs });
    }

    const body: VoiceConversation = {
      status: conversation.status,
      transcript,
      analysis: trimAnalysis(conversation.analysis),
    };
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return upstreamError(error);
  }
}
