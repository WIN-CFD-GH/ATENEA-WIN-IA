import type { Channel, Competitor } from "./catalog";
import type { CriterionScore } from "./rubric";

export type Speaker = "advisor" | "customer";

/** What the analysis marks on a single turn. */
export type TurnTag =
  | "price-objection"
  | "competitor"
  | "coverage"
  | "think-about-it"
  | "buying-signal"
  | "discovery"
  | "benefit";

export const TURN_TAG_META: Record<TurnTag, { label: string; tone: "failed" | "progress" | "info" | "ready" | "note" | "neutral" }> = {
  "price-objection": { label: "Objeción precio", tone: "failed" },
  competitor: { label: "Competidor", tone: "progress" },
  coverage: { label: "Cobertura", tone: "info" },
  "think-about-it": { label: "“Lo voy a pensar”", tone: "note" },
  "buying-signal": { label: "Señal de compra", tone: "ready" },
  discovery: { label: "Pregunta de descubrimiento", tone: "neutral" },
  benefit: { label: "Beneficio", tone: "neutral" },
};

export type Turn = {
  /** Seconds from the start of the call. */
  at: number;
  speaker: Speaker;
  text: string;
  tags?: readonly TurnTag[];
};

export type CallOutcome = "sale" | "no-sale";

export type LossReason =
  | "price"
  | "competitor-retention"
  | "no-coverage"
  | "think-about-it"
  | "not-decision-maker"
  | "bad-timing"
  | "contract-lock";

export const LOSS_REASON_LABELS: Record<LossReason, string> = {
  price: "Precio",
  "competitor-retention": "Retención del competidor",
  "no-coverage": "Sin cobertura",
  "think-about-it": "Lo va a pensar",
  "not-decision-maker": "No es quien decide",
  "bad-timing": "Momento inoportuno",
  "contract-lock": "Penalidad con operador actual",
};

export type ObjectionKind = "price" | "competitor" | "coverage" | "think-about-it" | "contract" | "installation";

export const OBJECTION_LABELS: Record<ObjectionKind, string> = {
  price: "Precio",
  competitor: "Competidor / oferta actual",
  coverage: "Cobertura / tecnología",
  "think-about-it": "Lo voy a pensar",
  contract: "Permanencia o penalidad",
  installation: "Tiempo de instalación",
};

export type InterestLevel = "high" | "medium" | "low";

export const INTEREST_LABELS: Record<InterestLevel, string> = {
  high: "Alto",
  medium: "Medio",
  low: "Bajo",
};

/** A field the AI extracted, with the quote that supports it. */
export type Evidenced<T> = { value: T; quote: string; at: number };

export type CallAnalysis = {
  outcome: Evidenced<CallOutcome>;
  lossReason?: Evidenced<LossReason>;
  competitor?: Evidenced<Competitor>;
  interest: Evidenced<InterestLevel>;
  planOffered: Evidenced<string>;
  objections: readonly ObjectionKind[];
  summary: string;
  nextBestAction: string;
  rubric: readonly CriterionScore[];
  /** What the advisor typified in Inconcert at hang-up. */
  inconcertTypification: string;
  /** What the AI concluded from the transcript. */
  aiTypification: string;
};

export type SalesCall = {
  id: string;
  leadId?: string;
  advisorId: string;
  customerName: string;
  district: string;
  channel: Channel;
  campaignId: string;
  dateLabel: string;
  durationSec: number;
  /** `full`: the whole diarized call; `excerpt`: the key moments only. */
  transcriptKind: "full" | "excerpt";
  turns: readonly Turn[];
  analysis: CallAnalysis;
};

export function typificationAgrees(analysis: CallAnalysis): boolean {
  return analysis.inconcertTypification === analysis.aiTypification;
}
