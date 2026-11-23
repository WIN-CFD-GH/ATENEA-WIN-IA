import type { Advisor } from "@/lib/domain/advisors";
import type { SalesCall } from "@/lib/domain/calls";
import { weightedScore } from "@/lib/domain/rubric";
import type { PracticeSession } from "@/lib/domain/trainer";
import { ADVISORS } from "@/lib/mock/advisors";
import { CALLS } from "@/lib/mock/calls";
import { PRACTICE_SESSIONS } from "@/lib/mock/trainer";

/** Read helpers over the mock data. Pure and synchronous: there is no backend. */

export function callsForAdvisor(advisorId: string): SalesCall[] {
  return CALLS.filter((call) => call.advisorId === advisorId);
}

export function practiceForAdvisor(advisorId: string): PracticeSession[] {
  return PRACTICE_SESSIONS.filter((session) => session.advisorId === advisorId);
}

export function callScore(call: SalesCall): number {
  return weightedScore(call.analysis.rubric);
}

export function advisorRealTotal(advisor: Advisor): number {
  return weightedScore(advisor.realScores);
}

export function advisorPracticeTotal(advisor: Advisor): number {
  return weightedScore(advisor.practiceScores);
}

/** Team average of the weighted rubric total on real calls (weighted by calls analysed). */
export function teamRealAverage(): number {
  const calls = ADVISORS.reduce((sum, advisor) => sum + advisor.callsAnalyzed, 0);
  const total = ADVISORS.reduce((sum, advisor) => sum + advisorRealTotal(advisor) * advisor.callsAnalyzed, 0);
  return Math.round(total / calls);
}

export function teamPracticeSessions(): number {
  return ADVISORS.reduce((sum, advisor) => sum + advisor.practiceSessions, 0);
}
