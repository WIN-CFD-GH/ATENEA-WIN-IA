import { ACADEMY_LABELS, normalizeAcademiesList, normalizeAcademy } from "@/lib/auth/academies";
import { getAtcPracticeSessions, getPracticeSessions } from "@/lib/data/repository";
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

  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    const sessions =
      academy === "atc"
        ? await getAtcPracticeSessions(advisorId)
        : await getPracticeSessions(advisorId);
    return Response.json(
      { sessions: sessions.slice(0, limit), source: "mock" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const supabase = supabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  let authUserId: string | null = null;
  let corporateRole: string | null = null;
  let supervisorTeam: string | null = null;
  let isAsesor = false;
  let allowedAcademies: string[] | null = null;
  let profileAdvisorId: string | null = null;

  if (supabaseConfigured()) {
    const serverClient = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await serverClient.auth.getUser();

    if (authError || !user) {
      return Response.json({ error: "No autenticado." }, { status: 401 });
    }

    authUserId = user.id;
    const [{ data: corporateUser }, { data: profile }] = await Promise.all([
      supabase
        .from("users")
        .select("rol, equipo, academias_habilitadas, academia_principal")
        .eq("auth_user_id", user.id)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("advisor_id")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

    if (profile && typeof profile.advisor_id === "string" && profile.advisor_id.trim()) {
      profileAdvisorId = profile.advisor_id.trim();
    }

    corporateRole = typeof corporateUser?.rol === "string" ? corporateUser.rol : "Asesor";
    supervisorTeam = typeof corporateUser?.equipo === "string" ? corporateUser.equipo.trim() : null;

    if (corporateRole === "Asesor") {
      isAsesor = true;
      allowedAcademies = normalizeAcademiesList(
        corporateUser?.academias_habilitadas,
        normalizeAcademy(corporateUser?.academia_principal),
      );
    }
  }

  let query = supabase
    .from("practice_sessions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (isAsesor && authUserId && allowedAcademies) {
    if (academy && ALLOWED_ACADEMIES.has(academy)) {
      const normalizedAcademy = academy === "atencion-tecnologica" ? "at" : academy;
      if (!allowedAcademies.includes(normalizedAcademy)) {
        return Response.json(
          { sessions: [], source: "supabase" },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
      query = query.eq("academy", academy);
    } else {
      query = query.in("academy", allowedAcademies);
    }

    if (profileAdvisorId) {
      query = query.or(`auth_user_id.eq.${authUserId},advisor_id.eq.${profileAdvisorId}`);
    } else {
      query = query.eq("auth_user_id", authUserId);
    }
  } else {
    if (corporateRole === "Supervisor") {
      if (!supervisorTeam) {
        return Response.json(
          { sessions: [], source: "supabase" },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
      query = query.eq("team", supervisorTeam);
    }
    if (academy && ALLOWED_ACADEMIES.has(academy)) {
      query = query.eq("academy", academy);
    }
    if (advisorId) {
      query = query.eq("advisor_id", advisorId);
    }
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

  let authUserId: string | null = null;
  let userId: string | null = null;
  let profileAdvisorId: string | null = null;
  let profileTeam: string | null = null;
  let advisorName: string | null = null;

  const writeClient = supabaseAdminConfigured()
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  if (supabaseConfigured()) {
    try {
      const serverClient = await createSupabaseServerClient();
      const {
        data: { user },
      } = await serverClient.auth.getUser();
      if (user) {
        authUserId = user.id;
        const [{ data: profile }, { data: corporateUser }] = await Promise.all([
          writeClient
            .from("profiles")
            .select("id, advisor_id, team")
            .eq("id", user.id)
            .maybeSingle(),
          writeClient
            .from("users")
            .select("nombres, apellidos, equipo")
            .eq("auth_user_id", user.id)
            .maybeSingle(),
        ]);
        if (profile) {
          userId = user.id;
          profileAdvisorId = typeof profile.advisor_id === "string" ? profile.advisor_id : null;
          profileTeam = typeof profile.team === "string" ? profile.team : null;
        }
        if (corporateUser) {
          const fullName = `${corporateUser.nombres ?? ""} ${corporateUser.apellidos ?? ""}`.trim();
          advisorName = fullName || null;
          if (!profileTeam && typeof corporateUser.equipo === "string" && corporateUser.equipo.trim()) {
            profileTeam = corporateUser.equipo.trim();
          }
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

  const row = {
    id: sessionId,
    academy,
    mode,
    advisor_id: advisorId,
    auth_user_id: authUserId,
    user_id: userId,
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

  if (mode === "exam" && overallScore !== null && authUserId !== null) {
    const certAcademy = academy === "atencion-tecnologica" ? "at" : academy;
    const certStatus = overallScore >= 80 ? "Aprobada" : "En curso";
    const academyLabel =
      ACADEMY_LABELS[certAcademy as keyof typeof ACADEMY_LABELS] ?? certAcademy;

    try {
      await writeClient
        .from("exam_assignments")
        .update({ status: "completed" })
        .eq("auth_user_id", authUserId)
        .eq("academy", certAcademy)
        .in("status", ["pending", "in_progress"]);

      await writeClient.from("certifications").upsert(
        {
          id: `cert-${certAcademy}-${authUserId}`,
          name: `Certificación ${academyLabel}`,
          academy: certAcademy,
          academy_label: academyLabel,
          level: "Evaluación oficial",
          advisor_id: advisorId,
          user_id: userId,
          auth_user_id: authUserId,
          team,
          advisor_name: advisorName,
          status: certStatus,
          score: overallScore,
          practice_session_id: data.id,
          issued_date: certStatus === "Aprobada" ? new Date().toISOString().slice(0, 10) : null,
        },
        { onConflict: "id" },
      );
    } catch {
      // Non-fatal: practice_sessions row is already persisted.
    }
  }

  return Response.json(
    { session: data, id: data.id, persisted: true },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
