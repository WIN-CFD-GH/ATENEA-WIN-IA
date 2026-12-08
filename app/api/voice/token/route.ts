import type { NextRequest } from "next/server";

import { ATC_SCENARIO_BY_ID } from "@/lib/mock/atc-trainer";
import { PERSONA_BY_ID } from "@/lib/mock/trainer";
import { agentFor, atcAgentFor, jsonError, upstreamError, voiceClient } from "@/lib/voice/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/voice/token?personaId=… | ?scenarioId=… → `{ token, conversationId }`.
 * Mints a one-time WebRTC conversation token for the persona's or ATC scenario's private agent.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const personaId = request.nextUrl.searchParams.get("personaId") ?? "";
  const scenarioId = request.nextUrl.searchParams.get("scenarioId") ?? "";

  let agentId: string | undefined;
  if (scenarioId !== "") {
    if (ATC_SCENARIO_BY_ID[scenarioId] === undefined) {
      return jsonError(400, "unknown_scenario", "Escenario ATC desconocido.");
    }
    const agent = atcAgentFor(scenarioId);
    if (agent === undefined) {
      return jsonError(
        503,
        "agent_not_setup",
        "El agente de voz de este escenario ATC no está configurado. Ejecuta pnpm voice:setup:atc.",
      );
    }
    agentId = agent.agentId;
  } else {
    if (PERSONA_BY_ID[personaId] === undefined) {
      return jsonError(400, "unknown_persona", "Persona desconocida.");
    }
    const agent = agentFor(personaId);
    if (agent === undefined) {
      return jsonError(503, "agent_not_setup", "El agente de voz de esta persona no está configurado. Ejecuta pnpm voice:setup.");
    }
    agentId = agent.agentId;
  }

  const client = voiceClient();
  if (client === undefined) {
    return jsonError(503, "voice_not_configured", "La práctica por voz no está configurada en este entorno (falta la clave de ElevenLabs).");
  }

  try {
    const { token, conversationId } = await client.conversationalAi.conversations.getWebrtcToken({ agentId });
    return Response.json({ token, conversationId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return upstreamError(error);
  }
}
