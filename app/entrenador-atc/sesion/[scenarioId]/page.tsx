import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AtcVoiceSession } from "@/components/trainer/atc-voice-session";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { ATC_RUBRIC_NAME } from "@/lib/domain/atc-rubric";
import { ATC_PRACTICE_SESSIONS, ATC_SCENARIO_BY_ID, ATC_SCENARIOS } from "@/lib/mock/atc-trainer";
import generatedAtcAgents from "@/lib/voice/atc-agents.generated.json";

type Params = { params: Promise<{ scenarioId: string }> };
type AgentEntry = { agentId: string; voiceId: string; voiceName: string };

const ATC_AGENTS = generatedAtcAgents as Record<string, AgentEntry | undefined>;

export const dynamicParams = false;

export function generateStaticParams() {
  return ATC_SCENARIOS.map((scenario) => ({ scenarioId: scenario.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { scenarioId } = await params;
  return { title: `Simulador ATC · ${ATC_SCENARIO_BY_ID[scenarioId]?.title ?? "Escenario"}` };
}

function voiceLabel(voiceName: string | undefined): string | undefined {
  if (voiceName === undefined) return undefined;
  const afterPrefix = voiceName.includes(" · ") ? voiceName.split(" · ").slice(1).join(" · ") : voiceName;
  return afterPrefix.split(" - ")[0]?.trim() || afterPrefix;
}

export default async function AtcSessionPage({ params }: Params) {
  const { scenarioId } = await params;
  const scenario = ATC_SCENARIO_BY_ID[scenarioId];
  if (scenario === undefined) notFound();

  const agent = Object.hasOwn(ATC_AGENTS, scenario.id) ? ATC_AGENTS[scenario.id] : undefined;
  const example = ATC_PRACTICE_SESSIONS.find((s) => s.scenarioId === scenario.id) ?? ATC_PRACTICE_SESSIONS[0];

  return (
    <>
      <Link href="/entrenador-atc" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver al Simulador ATC
      </Link>
      <PageHeader
        eyebrow="Pilar 2 · Simulador ATC"
        title={`Atención entrante · ${scenario.title}`}
        description="El cliente llama para realizar esta gestión. Saluda según el protocolo dentro de los primeros 4 segundos, valida cuando corresponda y cierra derivando a encuesta."
        meta={<Badge tone="orange">{ATC_RUBRIC_NAME}</Badge>}
      />
      <AtcVoiceSession
        scenario={scenario}
        voiceReady={agent !== undefined}
        voiceLabel={voiceLabel(agent?.voiceName)}
        exampleReportId={example?.id}
      />
    </>
  );
}
