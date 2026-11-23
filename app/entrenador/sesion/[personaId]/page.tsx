import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SameRubricChip } from "@/components/shared/domain-badges";
import { VoiceSession, type AdvisorOption } from "@/components/trainer/voice-session";
import { PageHeader } from "@/components/ui/page-header";
import { ADVISORS } from "@/lib/mock/advisors";
import { PERSONAS, PERSONA_BY_ID, PRACTICE_SESSIONS } from "@/lib/mock/trainer";
import generatedAgents from "@/lib/voice/agents.generated.json";

/**
 * Live voice practice: the advisor calls the persona (a private ElevenLabs
 * Agent) and, after hanging up, gets a report scored with the shared rubric.
 * The page is static; the call itself runs in the `VoiceSession` client
 * container through `/api/voice/*`.
 */

type Params = { params: Promise<{ personaId: string }> };

type AgentEntry = { agentId: string; voiceId: string; voiceName: string };

const AGENTS = generatedAgents as Record<string, AgentEntry | undefined>;

/** The demo advisor practising by default (Calling Outbound). */
const DEFAULT_ADVISOR_ID = "adv-04";

export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONAS.map((persona) => ({ personaId: persona.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { personaId } = await params;
  return { title: `Práctica con ${PERSONA_BY_ID[personaId]?.name ?? "persona"}` };
}

/** "GW-G4 Marisol · Elena - Versátil, Natural" → "Elena". */
function voiceLabel(voiceName: string | undefined): string | undefined {
  if (voiceName === undefined) return undefined;
  const afterPrefix = voiceName.includes(" · ") ? voiceName.split(" · ").slice(1).join(" · ") : voiceName;
  return afterPrefix.split(" - ")[0]?.trim() || afterPrefix;
}

export default async function PracticeSessionPage({ params }: Params) {
  const { personaId } = await params;
  const persona = PERSONA_BY_ID[personaId];
  if (persona === undefined) notFound();
  const agent = Object.hasOwn(AGENTS, persona.id) ? AGENTS[persona.id] : undefined;
  const example = PRACTICE_SESSIONS.find((session) => session.personaId === persona.id) ?? PRACTICE_SESSIONS[0];
  const advisors: AdvisorOption[] = ADVISORS.map((advisor) => ({
    id: advisor.id,
    name: advisor.name,
    realScores: advisor.realScores,
  }));

  return (
    <>
      <Link href="/entrenador" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver al simulador
      </Link>
      <PageHeader
        eyebrow="Pilar 2 · Simulador de práctica"
        title={`Práctica por voz con ${persona.name}`}
        description={`${persona.archetype}. Haz la llamada como si fuera real; al colgar, el evaluador puntúa la práctica y revela lo que el cliente no dijo.`}
        meta={<SameRubricChip />}
      />
      <VoiceSession
        persona={persona}
        voiceReady={agent !== undefined}
        voiceLabel={voiceLabel(agent?.voiceName)}
        advisors={advisors}
        defaultAdvisorId={DEFAULT_ADVISOR_ID}
        exampleReportId={example?.id}
      />
    </>
  );
}
