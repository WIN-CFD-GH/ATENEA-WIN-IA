import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AtcVoiceReport } from "@/components/trainer/atc-voice-report";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { ATC_RUBRIC_NAME, type AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome, AtcPracticeSession } from "@/lib/domain/atc-trainer";
import type { Improvement, PracticeTurn } from "@/lib/domain/trainer";
import { ATC_PRACTICE_SESSIONS, ATC_SCENARIO_BY_ID, ATC_SESSION_BY_ID } from "@/lib/mock/atc-trainer";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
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

function normalizeAtcOutcome(value: unknown): AtcOutcome {
  if (value === "resolved" || value === "transferred" || value === "unresolved") {
    return value;
  }
  return "unresolved";
}

async function loadAtcPracticeSession(sessionId: string): Promise<AtcPracticeSession | null> {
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
          scenarioId: typeof data.scenario_id === "string" ? data.scenario_id : "",
          advisorId: typeof data.advisor_id === "string" ? data.advisor_id : "adv-01",
          dateLabel: typeof data.date_label === "string" ? data.date_label : "",
          durationSec: typeof data.duration_sec === "number" ? data.duration_sec : 0,
          outcome: normalizeAtcOutcome(data.outcome),
          transcript: Array.isArray(data.transcripts) ? (data.transcripts as PracticeTurn[]) : [],
          evaluation: Array.isArray(data.evaluation) ? (data.evaluation as AtcCriterionScore[]) : [],
          improvements: Array.isArray(data.improvements) ? (data.improvements as Improvement[]) : [],
        };
      }
    } catch {
      // Fallback to static catalog when Supabase lookup is unavailable.
    }
  }

  return ATC_SESSION_BY_ID[sessionId] ?? null;
}

export default async function AtcReportPage({ params }: Params) {
  const { sessionId } = await params;
  const session = await loadAtcPracticeSession(sessionId);
  if (session === null) notFound();

  const scenario = ATC_SCENARIO_BY_ID[session.scenarioId] ?? null;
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
