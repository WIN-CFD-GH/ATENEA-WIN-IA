import type { ScoreMap } from "./rubric";

export type AdvisorTeam = "Calling Inbound" | "Calling Outbound" | "Social y WhatsApp";

export type WeeklyScore = {
  week: string;
  /** Average rubric total on real calls that week. */
  real: number;
  /** Average rubric total on practice sessions that week (null: no practice). */
  practice: number | null;
};

export type Advisor = {
  id: string;
  name: string;
  initials: string;
  team: AdvisorTeam;
  tenureMonths: number;
  /** Average per-criterion rubric score on real calls (last 30 days). */
  realScores: ScoreMap;
  /** Average per-criterion rubric score on practice sessions (last 30 days). */
  practiceScores: ScoreMap;
  trend: WeeklyScore[];
  callsAnalyzed: number;
  /** Lead → sale conversion on own calls (last 30 days). */
  conversion: number;
  /** Share of own sales landing in Platinum/Gold/Silver. */
  valuableSalesShare: number;
  practiceSessions: number;
  /** Seconds the advisor talks per second the customer talks. */
  talkListenRatio: number;
  /** Average open discovery questions per call. */
  discoveryQuestions: number;
};
