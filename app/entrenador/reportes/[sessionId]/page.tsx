import { ArrowLeft, Mic, Unlock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { RubricScorecard } from "@/components/shared/rubric-scorecard";
import { SameRubricChip } from "@/components/shared/domain-badges";
import { HiddenInfoPanel, PersonaHeading } from "@/components/trainer/persona-card";
import { ImprovementList, PracticeComparison, PracticeTranscript } from "@/components/trainer/practice-report-parts";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import {
  PRACTICE_OUTCOME_LABELS,
  type Improvement,
  type PracticeOutcome,
  type PracticeSession,
  type PracticeTurn,
} from "@/lib/domain/trainer";
import type { CriterionScore } from "@/lib/domain/rubric";
import { formatClock } from "@/lib/format";
import { ADVISOR_BY_ID, ADVISORS } from "@/lib/mock/advisors";
import { PERSONA_BY_ID, PRACTICE_SESSION_BY_ID, PRACTICE_SESSIONS } from "@/lib/mock/trainer";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ sessionId: string }> };

export const dynamicParams = true;

export function generateStaticParams() {
  return PRACTICE_SESSIONS.map((session) => ({ sessionId: session.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { sessionId } = await params;
  return { title: `Reporte ${sessionId}` };
}

function normalizeOutcome(value: unknown): PracticeOutcome {
  if (value === "accepted" || value === "rejected" || value === "follow-up") {
    return value;
  }
  return "follow-up";
}

async function loadPracticeSession(sessionId: string): Promise<PracticeSession | null> {
  if (supabaseConfigured() || supabaseAdminConfigured()) {
    try {
      const supabase = supabaseAdminConfigured()
        ? createSupabaseAdminClient()
        : await createSupabaseServerClient();
      const { data } = await supabase
        .from("practice_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();

      if (data) {
        return {
          id: String(data.id),
          personaId: typeof data.persona_id === "string" ? data.persona_id : "",
          advisorId: typeof data.advisor_id === "string" ? data.advisor_id : "adv-01",
          dateLabel: typeof data.date_label === "string" ? data.date_label : "",
          durationSec: typeof data.duration_sec === "number" ? data.duration_sec : 0,
          outcome: normalizeOutcome(data.outcome),
          evaluation: Array.isArray(data.evaluation) ? (data.evaluation as CriterionScore[]) : [],
          improvements: Array.isArray(data.improvements) ? (data.improvements as Improvement[]) : [],
          transcript: Array.isArray(data.transcripts) ? (data.transcripts as PracticeTurn[]) : [],
        };
      }
    } catch {
      // Fallback to static catalog when Supabase lookup is unavailable.
    }
  }

  return PRACTICE_SESSION_BY_ID[sessionId] ?? null;
}

export default async function PracticeReportPage({ params }: Params) {
  const { sessionId } = await params;
  const session = await loadPracticeSession(sessionId);
  if (session === null) notFound();
  const persona = PERSONA_BY_ID[session.personaId] ?? null;
  const advisor = ADVISOR_BY_ID[session.advisorId] ?? ADVISORS[0] ?? null;
  if (persona === null || advisor === null) notFound();

  return (
    <>
      <Link href="/entrenador" className="inline-flex items-center gap-2xs text-meta">
        <ArrowLeft aria-hidden="true" className="size-4" /> Volver al simulador
      </Link>
      <PageHeader
        eyebrow={`Reporte de práctica · ${session.id}`}
        title={`${advisor.name} con ${persona.name}`}
        description={`${persona.archetype} · ${session.dateLabel} · ${formatClock(session.durationSec)}`}
        meta={
          <>
            <SameRubricChip />
            <Badge tone={session.outcome === "accepted" ? "ready" : session.outcome === "rejected" ? "failed" : "note"}>
              {PRACTICE_OUTCOME_LABELS[session.outcome]}
            </Badge>
          </>
        }
        actions={
          <>
            <ButtonLink href={`/coaching/${advisor.id}`} variant="secondary">
              Ver perfil del asesor
            </ButtonLink>
            <ButtonLink href={`/entrenador/sesion/${persona.id}`} icon={<Mic aria-hidden="true" className="size-4" />}>
              Practicar de nuevo
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-xl max-[1180px]:grid-cols-1">
        <div className="flex min-w-0 flex-col gap-xl">
          <Card
            eyebrow="Evaluación"
            title="Rúbrica de la práctica"
            description="Puntaje, la cita de la práctica que lo justifica y la sugerencia. La diferencia compara con el promedio del asesor en llamadas reales."
            action={<SameRubricChip />}
          >
            <RubricScorecard
              scores={session.evaluation}
              compareTo={{ label: "llamadas reales", scores: advisor.realScores }}
              evidenceLabel="Evidencia de la práctica"
            />
          </Card>

          <Card eyebrow="Transcripción" title="La práctica, turno a turno">
            <PracticeTranscript turns={session.transcript} personaName={persona.name} />
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-xl">
          <Card tone="focal" eyebrow="Resultado" title="Práctica vs llamadas reales">
            <PracticeComparison scores={session.evaluation} realScores={advisor.realScores} />
          </Card>

          <Card eyebrow="Para la próxima" title="Qué cambiar">
            <ImprovementList improvements={session.improvements} />
          </Card>

          <Card
            eyebrow="Información oculta revelada"
            title="Lo que el cliente sabía y no dijo"
            action={<Badge tone="ready" icon={<Unlock aria-hidden="true" className="size-3" />}>Revelada</Badge>}
          >
            <PersonaHeading persona={persona} />
            <HiddenInfoPanel persona={persona} revealed />
          </Card>
        </div>
      </div>
    </>
  );
}
