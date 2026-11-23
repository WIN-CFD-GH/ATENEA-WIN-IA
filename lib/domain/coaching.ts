import { RUBRIC, type RubricCriterionId, type ScoreMap } from "./rubric";
import type { Persona } from "./trainer";

/** The criteria an advisor most needs to train: lowest real-call scores first. */
export function skillGaps(scores: ScoreMap, count = 2): RubricCriterionId[] {
  return [...RUBRIC]
    .sort((a, b) => scores[a.id] - scores[b.id])
    .slice(0, count)
    .map((criterion) => criterion.id);
}

export function strengths(scores: ScoreMap, count = 2): RubricCriterionId[] {
  return [...RUBRIC]
    .sort((a, b) => scores[b.id] - scores[a.id])
    .slice(0, count)
    .map((criterion) => criterion.id);
}

export type PracticeAssignment = { criterionId: RubricCriterionId; persona: Persona };

/**
 * Hyperbound-style auto-assignment: for each real-call gap, the persona built
 * to train that criterion (first in the library that focuses on it).
 */
export function assignPractice(scores: ScoreMap, personas: readonly Persona[], count = 2): PracticeAssignment[] {
  const assignments: PracticeAssignment[] = [];
  for (const criterionId of skillGaps(scores, RUBRIC.length)) {
    if (assignments.length >= count) break;
    const persona = personas.find(
      (candidate) =>
        candidate.focusCriteria.includes(criterionId) && !assignments.some((assignment) => assignment.persona.id === candidate.id),
    );
    if (persona !== undefined) assignments.push({ criterionId, persona });
  }
  return assignments;
}
