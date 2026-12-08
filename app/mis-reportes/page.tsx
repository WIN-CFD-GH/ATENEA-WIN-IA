import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import {
  MisReportesView,
  type ReportSessionItem,
} from "@/components/learning/mis-reportes-view";
import {
  getAdvisors,
  getAtcPracticeSessions,
  getPracticeSessions,
} from "@/lib/data/repository";
import { atcWeightedScore } from "@/lib/domain/atc-rubric";
import { weightedScore } from "@/lib/domain/rubric";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mis Reportes",
};

export default async function MisReportesPage() {
  const [commercialSessions, atcSessions, advisors] = await Promise.all([
    getPracticeSessions(),
    getAtcPracticeSessions(),
    getAdvisors(),
  ]);

  const initialSessions: ReportSessionItem[] = [
    ...commercialSessions.map((session) => ({
      id: session.id,
      academy: "comercial" as const,
      advisorId: session.advisorId,
      dateLabel: session.dateLabel,
      durationSec: session.durationSec,
      outcome: session.outcome,
      overallScore: weightedScore(session.evaluation),
      evaluation: session.evaluation.map((item) => ({
        criterionId: item.criterionId,
        score: item.score,
      })),
      reportHref: `/entrenador/reportes/${session.id}`,
    })),
    ...atcSessions.map((session) => ({
      id: session.id,
      academy: "atc" as const,
      advisorId: session.advisorId,
      dateLabel: session.dateLabel,
      durationSec: session.durationSec,
      outcome: session.outcome,
      overallScore: atcWeightedScore(session.evaluation),
      evaluation: session.evaluation.map((item) => ({
        criterionId: item.criterionId,
        score: item.score,
      })),
      reportHref: `/entrenador-atc/reportes/${session.id}`,
    })),
  ];

  const fallbackAdvisor = advisors[0] ?? null;

  return (
    <RoleGuard permission="view:mis-reportes">
      <MisReportesView
        initialSessions={initialSessions}
        fallbackAdvisor={fallbackAdvisor}
      />
    </RoleGuard>
  );
}
