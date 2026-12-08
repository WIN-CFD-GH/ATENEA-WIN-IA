import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AtcVoiceReport } from "@/components/trainer/atc-voice-report";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { ATC_RUBRIC_NAME } from "@/lib/domain/atc-rubric";
import { ADVISOR_BY_ID, advisorShortName } from "@/lib/mock/advisors";
import { ATC_CALL_BY_ID, ATC_CALLS } from "@/lib/mock/atc-calls";
import { ATC_SCENARIO_BY_ID, ATC_SCENARIOS } from "@/lib/mock/atc-trainer";
import { atcImprovementsFrom } from "@/lib/voice/atc-report";

type Params = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ATC_CALLS.map((call) => ({ id: call.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  return { title: `Llamada ATC ${id}` };
}

export default async function AtcCallDetailPage({ params }: Params) {
  const { id } = await params;
  const call = ATC_CALL_BY_ID[id];
  if (call === undefined) notFound();

  const scenario = ATC_SCENARIO_BY_ID[call.scenarioId] ?? ATC_SCENARIOS[0]!;
  const advisor = ADVISOR_BY_ID[call.advisorId];

  return (
    <>
      <Link href="/llamadas" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver a Análisis de llamadas
      </Link>
      <PageHeader
        eyebrow="Análisis de llamadas · ATC"
        title={`${call.id} · ${call.scenarioTitle}`}
        description={`${call.dateLabel} · Asesor: ${advisor ? advisorShortName(advisor) : call.advisorId} · Cliente: ${call.customerName}`}
        meta={
          <>
            <Badge tone="orange">{ATC_RUBRIC_NAME}</Badge>
            <Badge tone="neutral">Hostilidad alcanzada: Nivel {call.hostilityReached}</Badge>
          </>
        }
      />
      <AtcVoiceReport
        scenario={{ ...scenario, customerName: call.customerName }}
        evaluation={{
          source: "ai",
          scores: [...call.evaluation],
          outcome: call.outcome,
          improvements: atcImprovementsFrom(call.evaluation),
          summary: call.summary,
        }}
        transcript={call.transcript}
        durationSec={call.durationSec}
      />
    </>
  );
}
