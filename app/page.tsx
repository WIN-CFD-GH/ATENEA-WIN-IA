import { RoleHome, type HomeMetrics } from "@/components/home/role-home";
import { ATC_MANAGEMENT_SCENARIOS } from "@/lib/domain/atc-trainer";
import { weightedScore } from "@/lib/domain/rubric";
import { ADVISORS, advisorShortName } from "@/lib/mock/advisors";
import { PERSONAS } from "@/lib/mock/trainer";
import { teamPracticeSessions, teamRealAverage } from "@/lib/queries";

export default function HomePage() {
  const leaderboard = [...ADVISORS].sort(
    (a, b) => weightedScore(b.realScores) - weightedScore(a.realScores),
  );
  const topAdvisor = leaderboard[0];
  const teamPracticeAvg = Math.round(
    ADVISORS.reduce((sum, advisor) => sum + weightedScore(advisor.practiceScores), 0) /
      ADVISORS.length,
  );

  const metrics: HomeMetrics = {
    commercialPersonasCount: PERSONAS.length,
    atcScenariosCount: ATC_MANAGEMENT_SCENARIOS.length,
    advisorsCount: ADVISORS.length,
    teamRealAvg: teamRealAverage(),
    teamPracticeAvg,
    teamPracticeCount: teamPracticeSessions(),
    topAdvisorName: topAdvisor ? advisorShortName(topAdvisor) : "—",
    topAdvisorScore: topAdvisor ? weightedScore(topAdvisor.realScores) : 0,
  };

  return <RoleHome metrics={metrics} />;
}
