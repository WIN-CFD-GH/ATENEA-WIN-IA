/**
 * Field ids shared by the agent setup script (which declares them as
 * ElevenLabs data-collection fields) and the app (which reads them back from
 * the conversation analysis). Import-free on purpose: the setup script runs
 * on plain Node with type stripping and cannot resolve the `@/` alias.
 */

/** Integer 0–100 for one rubric criterion. */
export function scoreField(criterionId: string): string {
  return `score_${criterionId}`;
}

/** Verbatim quote from the advisor that justifies the score. */
export function evidenceField(criterionId: string): string {
  return `evidence_${criterionId}`;
}

/** One coaching line: "En lugar de …, prueba …". */
export function suggestionField(criterionId: string): string {
  return `suggestion_${criterionId}`;
}

/** accepted | rejected | follow-up, mirroring `PracticeOutcome`. */
export const OUTCOME_FIELD = "outcome";

export const OUTCOME_VALUES = ["accepted", "rejected", "follow-up"] as const;

/** resolved | transferred | unresolved, mirroring `AtcOutcome`. */
export const ATC_OUTCOME_VALUES = ["resolved", "transferred", "unresolved"] as const;

/** Name and tag every prospect agent carries in the ElevenLabs workspace. */
export const AGENT_TAG = "gw-g4-demo";

export const ATC_AGENT_TAG = "gw-g4-atc";

export function agentName(personaId: string): string {
  return `gw-g4-prospect-${personaId}`;
}

export function atcAgentName(scenarioId: string): string {
  return `gw-g4-atc-${scenarioId}`;
}

/** Hard limit of one practice call, enforced by the agent and the UI. */
export const MAX_CALL_SECONDS = 300;
