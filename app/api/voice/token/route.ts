import type { NextRequest } from "next/server";

import { PERSONA_BY_ID } from "@/lib/mock/trainer";
import { agentFor, jsonError, upstreamError, voiceClient } from "@/lib/voice/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/voice/token?personaId=… → `{ token, conversationId }`.
 * Mints a one-time WebRTC conversation token for the persona's private agent.
 * The agent id comes only from the generated mapping (allowlist).
 */
export async function GET(request: NextRequest): Promise<Response> {
  const personaId = request.nextUrl.searchParams.get("personaId") ?? "";
  if (PERSONA_BY_ID[personaId] === undefined) {
    return jsonError(400, "unknown_persona", "Persona desconocida.");
  }
  const agent = agentFor(personaId);
  if (agent === undefined) {
    return jsonError(503, "agent_not_setup", "El agente de voz de esta persona no está configurado. Ejecuta pnpm voice:setup.");
  }
  const client = voiceClient();
  if (client === undefined) {
    return jsonError(503, "voice_not_configured", "La práctica por voz no está configurada en este entorno (falta la clave de ElevenLabs).");
  }

  try {
    const { token, conversationId } = await client.conversationalAi.conversations.getWebrtcToken({ agentId: agent.agentId });
    return Response.json({ token, conversationId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return upstreamError(error);
  }
}
