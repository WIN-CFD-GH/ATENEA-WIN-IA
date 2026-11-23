import type { Advisor, AdvisorTeam, WeeklyScore } from "@/lib/domain/advisors";
import type { ScoreMap } from "@/lib/domain/rubric";

/** Fictional advisors. Scores are rubric averages over the last 30 days (simulated). */

const WEEKS = ["S35", "S36", "S37", "S38", "S39", "S40", "S41", "S42"] as const;

/** [opening, discovery, coverage, offer, objections, closing, empathy] */
type Scores7 = [number, number, number, number, number, number, number];

function scoreMap([opening, discovery, coverage, offer, objections, closing, empathy]: Scores7): ScoreMap {
  return { opening, discovery, coverage, offer, objections, closing, empathy };
}

function trend(real: readonly number[], practice: readonly (number | null)[]): WeeklyScore[] {
  return WEEKS.map((week, index) => ({ week, real: real[index] ?? 0, practice: practice[index] ?? null }));
}

type AdvisorRow = {
  id: string;
  name: string;
  team: AdvisorTeam;
  tenureMonths: number;
  real: Scores7;
  practice: Scores7;
  realTrend: number[];
  practiceTrend: (number | null)[];
  callsAnalyzed: number;
  conversion: number;
  valuableSalesShare: number;
  practiceSessions: number;
  talkListenRatio: number;
  discoveryQuestions: number;
};

const ROWS: readonly AdvisorRow[] = [
  {
    id: "adv-01", name: "Rosa Huamán Castro", team: "Calling Inbound", tenureMonths: 38,
    real: [88, 84, 90, 85, 80, 83, 89], practice: [90, 86, 92, 88, 84, 86, 90],
    realTrend: [80, 81, 82, 83, 82, 84, 85, 85], practiceTrend: [null, 84, 85, null, 86, 87, null, 88],
    callsAnalyzed: 212, conversion: 0.142, valuableSalesShare: 0.71, practiceSessions: 5, talkListenRatio: 0.92, discoveryQuestions: 6.1,
  },
  {
    id: "adv-02", name: "Carlos Quispe Rojas", team: "Calling Inbound", tenureMonths: 26,
    real: [85, 82, 84, 83, 74, 80, 84], practice: [86, 84, 85, 86, 79, 82, 85],
    realTrend: [74, 75, 77, 77, 79, 80, 81, 82], practiceTrend: [72, 76, 78, 80, 81, 82, 83, 84],
    callsAnalyzed: 198, conversion: 0.131, valuableSalesShare: 0.68, practiceSessions: 9, talkListenRatio: 1.02, discoveryQuestions: 5.4,
  },
  {
    id: "adv-03", name: "Lucía Paredes Núñez", team: "Social y WhatsApp", tenureMonths: 31,
    real: [87, 88, 86, 87, 89, 86, 91], practice: [88, 90, 87, 88, 91, 88, 92],
    realTrend: [84, 85, 85, 86, 87, 87, 88, 88], practiceTrend: [86, null, 88, null, 89, null, 90, 90],
    callsAnalyzed: 176, conversion: 0.158, valuableSalesShare: 0.74, practiceSessions: 4, talkListenRatio: 0.85, discoveryQuestions: 6.8,
  },
  {
    id: "adv-04", name: "Jorge Mendoza Salas", team: "Calling Outbound", tenureMonths: 9,
    real: [76, 60, 72, 66, 55, 58, 70], practice: [80, 70, 76, 72, 64, 66, 74],
    realTrend: [56, 57, 58, 60, 61, 62, 63, 64], practiceTrend: [60, 62, 64, 66, 68, 69, 70, 71],
    callsAnalyzed: 241, conversion: 0.071, valuableSalesShare: 0.49, practiceSessions: 12, talkListenRatio: 1.48, discoveryQuestions: 2.9,
  },
  {
    id: "adv-05", name: "Milagros Flores Ayala", team: "Social y WhatsApp", tenureMonths: 15,
    real: [82, 76, 80, 79, 72, 74, 83], practice: [84, 80, 82, 82, 77, 78, 85],
    realTrend: [72, 72, 73, 74, 75, 76, 77, 77], practiceTrend: [null, 74, null, 77, 78, null, 80, 81],
    callsAnalyzed: 164, conversion: 0.118, valuableSalesShare: 0.63, practiceSessions: 6, talkListenRatio: 1.05, discoveryQuestions: 4.8,
  },
  {
    id: "adv-06", name: "Diego Salazar Pérez", team: "Calling Inbound", tenureMonths: 6,
    real: [70, 48, 66, 58, 42, 50, 62], practice: [74, 58, 70, 64, 55, 60, 66],
    realTrend: [49, 50, 50, 51, 52, 53, 54, 55], practiceTrend: [null, null, 52, 55, 57, 60, 62, 63],
    callsAnalyzed: 228, conversion: 0.064, valuableSalesShare: 0.44, practiceSessions: 8, talkListenRatio: 1.62, discoveryQuestions: 2.1,
  },
  {
    id: "adv-07", name: "Katherine Rojas Vílchez", team: "Calling Inbound", tenureMonths: 19,
    real: [84, 78, 82, 80, 68, 62, 84], practice: [85, 82, 84, 82, 74, 72, 86],
    realTrend: [70, 70, 71, 72, 72, 73, 74, 74], practiceTrend: [70, null, 74, null, 76, 77, null, 79],
    callsAnalyzed: 187, conversion: 0.104, valuableSalesShare: 0.66, practiceSessions: 5, talkListenRatio: 0.98, discoveryQuestions: 5.2,
  },
  {
    id: "adv-08", name: "Renato Vargas Lozada", team: "Social y WhatsApp", tenureMonths: 12,
    real: [80, 72, 78, 74, 62, 66, 78], practice: [82, 76, 80, 78, 70, 72, 80],
    realTrend: [66, 66, 67, 68, 68, 69, 70, 71], practiceTrend: [null, 68, null, 71, null, 73, 74, 75],
    callsAnalyzed: 158, conversion: 0.097, valuableSalesShare: 0.58, practiceSessions: 4, talkListenRatio: 1.12, discoveryQuestions: 4.1,
  },
  {
    id: "adv-09", name: "Andrea Chávez Meléndez", team: "Calling Outbound", tenureMonths: 4,
    real: [72, 52, 64, 56, 40, 48, 66], practice: [76, 60, 70, 62, 50, 56, 70],
    realTrend: [48, 48, 49, 50, 51, 52, 52, 53], practiceTrend: [null, null, null, 54, 56, 58, 60, 61],
    callsAnalyzed: 233, conversion: 0.058, valuableSalesShare: 0.41, practiceSessions: 7, talkListenRatio: 1.55, discoveryQuestions: 2.4,
  },
  {
    id: "adv-10", name: "Luis Ccori Huallpa", team: "Calling Outbound", tenureMonths: 22,
    real: [78, 68, 76, 72, 64, 60, 76], practice: [80, 72, 78, 76, 70, 68, 78],
    realTrend: [66, 67, 67, 68, 68, 69, 69, 70], practiceTrend: [null, null, 68, null, 70, null, 72, null],
    callsAnalyzed: 219, conversion: 0.083, valuableSalesShare: 0.55, practiceSessions: 3, talkListenRatio: 1.21, discoveryQuestions: 3.6,
  },
];

function initials(name: string): string {
  const [first = "", second = ""] = name.split(" ");
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

export const ADVISORS: readonly Advisor[] = ROWS.map((row) => ({
  id: row.id,
  name: row.name,
  initials: initials(row.name),
  team: row.team,
  tenureMonths: row.tenureMonths,
  realScores: scoreMap(row.real),
  practiceScores: scoreMap(row.practice),
  trend: trend(row.realTrend, row.practiceTrend),
  callsAnalyzed: row.callsAnalyzed,
  conversion: row.conversion,
  valuableSalesShare: row.valuableSalesShare,
  practiceSessions: row.practiceSessions,
  talkListenRatio: row.talkListenRatio,
  discoveryQuestions: row.discoveryQuestions,
}));

export const ADVISOR_BY_ID: Record<string, Advisor> = Object.fromEntries(ADVISORS.map((a) => [a.id, a]));

/** Short display name: first name + first surname. */
export function advisorShortName(advisor: Advisor): string {
  const [first = "", second = ""] = advisor.name.split(" ");
  return `${first} ${second}`.trim();
}
