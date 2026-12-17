import { evaluateAndIssueCertification } from "@/lib/certifications/engine";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_ACADEMIES = new Set([
  "comercial",
  "atc",
  "fidelizaciones",
  "reclamos",
  "atencion-tecnologica",
  "at",
]);

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const academy = searchParams.get("academy");
  const advisorId = searchParams.get("advisorId") ?? undefined;
  const rawLimit = Number(searchParams.get("limit") ?? "50");
  const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.trunc(rawLimit))) : 50;

  const mine = searchParams.get("mine") === "true";

  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    return Response.json(
      { error: "supabase_unavailable", sessions: [] },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let authUserId: string | null = null;
  if (mine && supabaseConfigured()) {
    const serverClient = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await serverClient.auth.getUser();
    if (authError || !user) {
      return Response.json(
        { error: "No autenticado.", sessions: [] },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    authUserId = user.id;
  }

  const supabase = supabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  let query = supabase
    .from("practice_sessions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (mine && authUserId) {
    query = query.or(`auth_user_id.eq.${authUserId},user_id.eq.${authUserId}`);
  }
  if (academy && ALLOWED_ACADEMIES.has(academy)) {
    query = query.eq("academy", academy);
  }
  if (advisorId) {
    query = query.eq("advisor_id", advisorId);
  }

  const { data, error } = await query;
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(
    { sessions: data ?? [], source: "supabase" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    return Response.json(
      { error: "supabase_unavailable", persisted: false },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const academy =
    typeof payload.academy === "string" && ALLOWED_ACADEMIES.has(payload.academy)
      ? payload.academy
      : "comercial";
  const mode = payload.mode === "exam" ? "exam" : "training";
  const outcome = typeof payload.outcome === "string" ? payload.outcome.trim() : "";

  if (!outcome) {
    return Response.json({ error: "El campo outcome es requerido." }, { status: 400 });
  }

  const sessionId =
    typeof payload.id === "string" && payload.id.trim().length > 0
      ? payload.id.trim()
      : `ps-${academy}-${Date.now()}`;

  const durationSec =
    typeof payload.durationSec === "number" && Number.isFinite(payload.durationSec) && payload.durationSec >= 0
      ? Math.round(payload.durationSec)
      : 0;

  const overallScore =
    typeof payload.overallScore === "number" &&
    Number.isFinite(payload.overallScore) &&
    payload.overallScore >= 0 &&
    payload.overallScore <= 100
      ? Number(payload.overallScore.toFixed(2))
      : null;

  const dateLabel =
    typeof payload.dateLabel === "string" && payload.dateLabel.trim().length > 0
      ? payload.dateLabel.trim()
      : new Date().toLocaleDateString("es-PE", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

  let userId: string | null = null;
  let profileAdvisorId: string | null = null;
  let profileTeam: string | null = null;

  if (supabaseConfigured()) {
    try {
      const serverClient = await createSupabaseServerClient();
      const {
        data: { user },
      } = await serverClient.auth.getUser();
      if (user) {
        userId = user.id;
        const { data: profile } = await serverClient
          .from("profiles")
          .select("advisor_id, team")
          .eq("id", user.id)
          .maybeSingle();
        if (profile) {
          profileAdvisorId = typeof profile.advisor_id === "string" ? profile.advisor_id : null;
          profileTeam = typeof profile.team === "string" ? profile.team : null;
        }
      }
    } catch {
      // Ignore auth lookup errors when persisting with admin client.
    }
  }

  const advisorId =
    typeof payload.advisorId === "string" && payload.advisorId.trim().length > 0
      ? payload.advisorId.trim()
      : (profileAdvisorId ?? "adv-01");

  const team =
    typeof payload.team === "string" && payload.team.trim().length > 0
      ? payload.team.trim()
      : profileTeam;

  const examAssignmentId =
    typeof payload.examAssignmentId === "string" && payload.examAssignmentId.trim().length > 0
      ? payload.examAssignmentId.trim()
      : null;
  const startedAt =
    typeof payload.startedAt === "string" && payload.startedAt.trim().length > 0
      ? payload.startedAt.trim()
      : null;
  const completedAt = new Date().toISOString();
  const evaluatorModel =
    typeof payload.evaluatorModel === "string" && payload.evaluatorModel.trim().length > 0
      ? payload.evaluatorModel.trim()
      : null;
  const evaluatorProvider =
    typeof payload.evaluatorProvider === "string" && payload.evaluatorProvider.trim().length > 0
      ? payload.evaluatorProvider.trim()
      : evaluatorModel?.startsWith("gpt")
        ? "openai"
        : null;

  const writeClient = supabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  let advisorIdentityId: string | null = null;
  let fullNameSnapshot: string | null = null;
  let documentSnapshot: string | null = null;
  let academySnapshot: string | null = null;
  let resolvedExamAssignmentId: string | null = examAssignmentId;

  if (userId) {
    try {
      const { data: identityRow } = await writeClient
        .from("advisor_identities")
        .select("id, nombres, apellidos, tipo_documento, numero_documento, academia_principal")
        .eq("auth_user_id", userId)
        .eq("status", "active")
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (identityRow) {
        advisorIdentityId = identityRow.id;
        fullNameSnapshot = `${identityRow.nombres} ${identityRow.apellidos}`.trim();
        documentSnapshot = identityRow.numero_documento
          ? `${identityRow.tipo_documento}: ${identityRow.numero_documento}`
          : null;
        academySnapshot = identityRow.academia_principal;
      }

      if (mode === "exam" && !resolvedExamAssignmentId) {
        const scenarioLookup = typeof payload.scenarioId === "string" ? payload.scenarioId : null;
        let examQuery = writeClient
          .from("exam_assignments")
          .select("id")
          .eq("auth_user_id", userId)
          .eq("academy", academy)
          .in("status", ["in_progress", "pending"])
          .order("started_at", { ascending: false, nullsFirst: false })
          .limit(1);
        if (scenarioLookup) {
          examQuery = examQuery.eq("scenario_id", scenarioLookup);
        }
        const { data: matchedExam } = await examQuery.maybeSingle();
        if (matchedExam?.id) {
          resolvedExamAssignmentId = matchedExam.id;
        }
      }
    } catch {
      // Non-blocking lookup
    }
  }

  const row = {
    id: sessionId,
    academy,
    mode,
    advisor_id: advisorId,
    user_id: userId,
    auth_user_id: userId,
    advisor_identity_id: advisorIdentityId,
    advisor_full_name_snapshot: fullNameSnapshot,
    advisor_document_snapshot: documentSnapshot,
    advisor_academy_snapshot: academySnapshot,
    exam_assignment_id: resolvedExamAssignmentId,
    started_at: startedAt,
    completed_at: completedAt,
    evaluator_model: evaluatorModel,
    evaluator_provider: evaluatorProvider,
    team,
    persona_id: typeof payload.personaId === "string" ? payload.personaId : null,
    scenario_id: typeof payload.scenarioId === "string" ? payload.scenarioId : null,
    date_label: dateLabel,
    duration_sec: durationSec,
    outcome,
    overall_score: overallScore,
    transcripts: Array.isArray(payload.transcript) ? payload.transcript : [],
    evaluation: Array.isArray(payload.evaluation) ? payload.evaluation : [],
    improvements: Array.isArray(payload.improvements) ? payload.improvements : [],
    coaching_summary:
      typeof payload.coachingSummary === "object" &&
      payload.coachingSummary !== null &&
      !Array.isArray(payload.coachingSummary)
        ? payload.coachingSummary
        : {},
  };

  const { data, error } = await writeClient
    .from("practice_sessions")
    .upsert(row, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    return Response.json({ error: error.message, persisted: false }, { status: 500 });
  }

  if (mode === "exam" && resolvedExamAssignmentId) {
    try {
      await writeClient
        .from("exam_assignments")
        .update({
          status: "completed",
          completed_at: completedAt,
          practice_session_id: data.id,
          overall_score: overallScore,
          gpt_model: evaluatorModel,
          gpt_evaluation: {
            evaluation: row.evaluation,
            improvements: row.improvements,
            coachingSummary: row.coaching_summary,
            outcome,
            evaluatorModel,
            evaluatorProvider,
          },
          updated_at: completedAt,
        })
        .eq("id", resolvedExamAssignmentId);
    } catch {
      // Non-blocking exam assignment update
    }
  }

  let certificationResult = null;
  if (userId && mode === "exam" && overallScore !== null) {
    try {
      certificationResult = await evaluateAndIssueCertification({
        authUserId: userId,
        academy,
        mode,
        overallScore,
        practiceSessionId: data.id,
        examAssignmentId: resolvedExamAssignmentId,
        fallbackAdvisorId: advisorId,
        fallbackTeam: team,
      });
    } catch {
      certificationResult = null;
    }
  }

  return Response.json(
    { session: data, id: data.id, persisted: true, certificationResult },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
