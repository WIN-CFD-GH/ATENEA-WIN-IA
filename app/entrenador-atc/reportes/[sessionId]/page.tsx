import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AtcVoiceReport } from "@/components/trainer/atc-voice-report";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { getAtcPracticeSessionById, getAtcScenarioById } from "@/lib/data/repository";
import { ATC_RUBRIC_NAME } from "@/lib/domain/atc-rubric";
import { ATC_PRACTICE_SESSIONS } from "@/lib/mock/atc-trainer";
import { atcImprovementsFrom } from "@/lib/voice/atc-report";

type Params = { params: Promise<{ sessionId: string }> };

export const dynamicParams = true;

export function generateStaticParams() {
  return ATC_PRACTICE_SESSIONS.map((session) => ({ sessionId: session.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { sessionId } = await params;
  return { title: `Reporte ATC ${sessionId}` };
}

export default async function AtcReportPage({ params }: Params) {
  const { sessionId } = await params;
  const session = await getAtcPracticeSessionById(sessionId);
  if (session === null) notFound();

  const scenario = await getAtcScenarioById(session.scenarioId);
  if (scenario === null) notFound();

  return (
    <>
      <Link href="/entrenador-atc" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver al Simulador ATC
      </Link>
      <PageHeader
        eyebrow="Pilar 2 · Reporte de práctica ATC"
        title={`Sesión ${session.id} · ${scenario.title}`}
        description={session.dateLabel}
        meta={<Badge tone="orange">{ATC_RUBRIC_NAME}</Badge>}
      />
      <AtcVoiceReport
        scenario={scenario}
        evaluation={{
          source: "ai",
          scores: [...session.evaluation],
          outcome: session.outcome,
          improvements: session.improvements.length > 0 ? [...session.improvements] : atcImprovementsFrom(session.evaluation),
        }}
        transcript={session.transcript}
        durationSec={session.durationSec}
      />
    </>
  );
}
