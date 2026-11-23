/**
 * WIN's RFM value segments (the segmentation project already delivered) and the
 * arithmetic the demo does with them: a segment mix and its expected value.
 */
export type RfmSegment = "platinum" | "gold" | "silver" | "monitor" | "risk";

export const RFM_SEGMENTS: readonly RfmSegment[] = ["platinum", "gold", "silver", "monitor", "risk"];

/** Platinum, Gold and Silver: the segments a sale "of value" lands in. */
export const VALUABLE_SEGMENTS: readonly RfmSegment[] = ["platinum", "gold", "silver"];

export type SegmentMeta = {
  label: string;
  /** CSS custom property holding the segment colour. */
  color: string;
  /** Simulated 12-month contribution margin of a customer in the segment (S/). */
  value12m: number;
  valuable: boolean;
  description: string;
};

export const SEGMENT_META: Record<RfmSegment, SegmentMeta> = {
  platinum: {
    label: "Platinum",
    color: "var(--seg-platinum)",
    value12m: 1450,
    valuable: true,
    description: "Plan alto, paga puntual, larga permanencia.",
  },
  gold: {
    label: "Gold",
    color: "var(--seg-gold)",
    value12m: 1050,
    valuable: true,
    description: "Buen ticket y buena permanencia.",
  },
  silver: {
    label: "Silver",
    color: "var(--seg-silver)",
    value12m: 720,
    valuable: true,
    description: "Cliente estable de ticket medio.",
  },
  monitor: {
    label: "Monitor",
    color: "var(--seg-monitor)",
    value12m: 420,
    valuable: false,
    description: "Señales de pago tardío o baja permanencia.",
  },
  risk: {
    label: "Risk",
    color: "var(--seg-risk)",
    value12m: 160,
    valuable: false,
    description: "Alta probabilidad de mora o baja temprana.",
  },
};

/** Shares per segment that add up to 1. */
export type SegmentMix = Record<RfmSegment, number>;

export function normalizeMix(mix: SegmentMix): SegmentMix {
  const total = RFM_SEGMENTS.reduce((sum, segment) => sum + mix[segment], 0);
  if (total <= 0) return { ...mix };
  return {
    platinum: mix.platinum / total,
    gold: mix.gold / total,
    silver: mix.silver / total,
    monitor: mix.monitor / total,
    risk: mix.risk / total,
  };
}

export function valuableShare(mix: SegmentMix): number {
  return VALUABLE_SEGMENTS.reduce((sum, segment) => sum + mix[segment], 0);
}

/** Expected 12-month value of one customer drawn from `mix` (S/). */
export function expectedValue(mix: SegmentMix): number {
  return RFM_SEGMENTS.reduce((sum, segment) => sum + mix[segment] * SEGMENT_META[segment].value12m, 0);
}

/** The most likely segment of a mix. */
export function topSegment(mix: SegmentMix): RfmSegment {
  return RFM_SEGMENTS.reduce((best, segment) => (mix[segment] > mix[best] ? segment : best), "platinum" as RfmSegment);
}
