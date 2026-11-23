import type { RubricCriterionId } from "@/lib/domain/rubric";

/**
 * Evaluator calibration (simulated): 60 calls double-scored by supervisors and
 * the AI evaluator. Agreement = both within ±10 points on the criterion.
 */
export const CALIBRATION = {
  sample: 60,
  overall: 0.86,
  byCriterion: [
    { criterionId: "opening", agreement: 0.94 },
    { criterionId: "discovery", agreement: 0.86 },
    { criterionId: "coverage", agreement: 0.92 },
    { criterionId: "offer", agreement: 0.84 },
    { criterionId: "objections", agreement: 0.81 },
    { criterionId: "closing", agreement: 0.88 },
    { criterionId: "empathy", agreement: 0.79 },
  ] as { criterionId: RubricCriterionId; agreement: number }[],
};
