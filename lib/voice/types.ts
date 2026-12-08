/**
 * The trimmed conversation the report needs, as returned by
 * `/api/voice/conversations/[id]`. Client-safe: no ElevenLabs SDK types.
 */
export type VoiceConversationStatus = "initiated" | "in-progress" | "processing" | "done" | "failed";

/** "advisor" is the human (ElevenLabs role `user`); "persona" is the agent. */
export type VoiceTurn = { role: "advisor" | "persona"; text: string; at: number };

export type VoiceDataValue = string | number | boolean | null;

export type VoiceAnalysis = {
  /** Evaluation criteria results keyed by rubric criterion id. */
  criteria: Record<string, { result: "success" | "failure" | "unknown"; rationale: string }>;
  /** Data-collection results keyed by field id (see `evaluation-fields.ts`). */
  data: Record<string, { value: VoiceDataValue; rationale: string }>;
  summary: string;
};

export type VoiceConversation = {
  status: VoiceConversationStatus;
  transcript: VoiceTurn[];
  analysis: VoiceAnalysis | null;
};
