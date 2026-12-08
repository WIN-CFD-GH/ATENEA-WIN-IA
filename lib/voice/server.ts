import { ElevenLabsClient, ElevenLabsError } from "@elevenlabs/elevenlabs-js";

import generated from "./agents.generated.json";
import atcGenerated from "./atc-agents.generated.json";

/**
 * Server-only access to ElevenLabs. Imported by route handlers alone: the API
 * key never leaves the server, and only agents written by `pnpm voice:setup`
 * or `pnpm voice:setup:atc` can be reached — an id is an allowlist key.
 */

export type VoiceAgentEntry = { agentId: string; voiceId: string; voiceName: string };

const AGENTS = generated as Record<string, VoiceAgentEntry | undefined>;
const ATC_AGENTS = atcGenerated as Record<string, VoiceAgentEntry | undefined>;

const KNOWN_AGENT_IDS = new Set([
  ...Object.values(AGENTS).flatMap((entry) => (entry === undefined ? [] : [entry.agentId])),
  ...Object.values(ATC_AGENTS).flatMap((entry) => (entry === undefined ? [] : [entry.agentId])),
]);

export function agentFor(personaId: string): VoiceAgentEntry | undefined {
  return Object.hasOwn(AGENTS, personaId) ? AGENTS[personaId] : undefined;
}

export function atcAgentFor(scenarioId: string): VoiceAgentEntry | undefined {
  return Object.hasOwn(ATC_AGENTS, scenarioId) ? ATC_AGENTS[scenarioId] : undefined;
}

export function isKnownAgent(agentId: string): boolean {
  return KNOWN_AGENT_IDS.has(agentId);
}

/** `undefined` when the key is not configured. */
export function voiceClient(): ElevenLabsClient | undefined {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (apiKey === undefined || apiKey === "") return undefined;
  return new ElevenLabsClient({ apiKey, timeoutInSeconds: 20 });
}

export type VoiceErrorBody = { error: string; message: string };

export function jsonError(status: number, error: string, message: string): Response {
  return Response.json({ error, message } satisfies VoiceErrorBody, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/** Maps an upstream failure to a response without leaking request details. */
export function upstreamError(error: unknown): Response {
  if (error instanceof ElevenLabsError && error.statusCode === 404) {
    return jsonError(404, "not_found", "La conversación no existe.");
  }
  if (error instanceof ElevenLabsError && (error.statusCode === 401 || error.statusCode === 403)) {
    return jsonError(503, "voice_unauthorized", "La clave de ElevenLabs no tiene permisos para este agente.");
  }
  if (error instanceof ElevenLabsError && error.statusCode === 429) {
    return jsonError(503, "voice_busy", "Se alcanzó el límite de uso o de llamadas simultáneas de ElevenLabs.");
  }
  return jsonError(502, "voice_upstream", "No se pudo contactar al servicio de voz.");
}
