import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  if (!supabaseConfigured()) {
    return Response.json(
      { error: "Supabase no configurado.", assignments: [], openAiConfigured: false },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const serverClient = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await serverClient.auth.getUser();

  if (authError || !user) {
    return Response.json(
      { error: "No autenticado." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const db = supabaseAdminConfigured() ? createSupabaseAdminClient() : serverClient;
  const openAiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());

  const { data: userRow } = await db
    .from("users")
    .select("auth_user_id, rol, academia_principal, academias_habilitadas")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  const roleLower = String(userRow?.rol ?? "asesor").trim().toLowerCase();
  const rawAcademies: string[] = [];
  if (typeof userRow?.academia_principal === "string") rawAcademies.push(userRow.academia_principal);
  if (Array.isArray(userRow?.academias_habilitadas)) {
    for (const item of userRow.academias_habilitadas) {
      if (typeof item === "string") rawAcademies.push(item);
    }
  }
  const enabledSet = new Set<AcademySlug>();
  for (const raw of rawAcademies) {
    const slug = normalizeAcademySlug(raw);
    if (slug) enabledSet.add(slug);
  }
  if (enabledSet.size === 0) enabledSet.add("comercial");
  const enabledAcademies = Array.from(enabledSet);

  let query = db
    .from("exam_assignments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (roleLower === "asesor") {
    query = query.eq("auth_user_id", user.id).in("academy", enabledAcademies);
  } else if (roleLower === "supervisor") {
    query = query.eq("supervisor_auth_user_id", user.id).in("academy", enabledAcademies);
  }

  const { data, error } = await query;
  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    {
      assignments: data ?? [],
      enabledAcademies,
      role: roleLower,
      openAiConfigured,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  if (!supabaseConfigured()) {
    return Response.json({ error: "Supabase no configurado." }, { status: 503 });
  }

  const serverClient = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await serverClient.auth.getUser();

  if (authError || !user) {
    return Response.json({ error: "No autenticado." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const action = typeof body.action === "string" ? body.action.trim() : "";
  const examAssignmentId =
    typeof body.examAssignmentId === "string" ? body.examAssignmentId.trim() : "";

  if (!examAssignmentId) {
    return Response.json({ error: "Falta examAssignmentId." }, { status: 400 });
  }

  const db = supabaseAdminConfigured() ? createSupabaseAdminClient() : serverClient;
  const { data: existing, error: fetchError } = await db
    .from("exam_assignments")
    .select("*")
    .eq("id", examAssignmentId)
    .maybeSingle();

  if (fetchError || !existing) {
    return Response.json({ error: "Asignación de examen no encontrada." }, { status: 404 });
  }

  if (existing.auth_user_id !== user.id) {
    return Response.json(
      { error: "No puedes operar sobre una evaluación asignada a otro asesor." },
      { status: 403 },
    );
  }

  if (action === "start") {
    if (existing.status === "cancelled" || existing.status === "completed") {
      return Response.json(
        { error: `La evaluación ya se encuentra en estado ${existing.status}.` },
        { status: 409 },
      );
    }
    if (existing.incident_reported) {
      return Response.json(
        {
          error:
            "Este examen tiene una incidencia técnica registrada. Solicita autorización de reinicio a un administrador.",
        },
        { status: 409 },
      );
    }

    const nowIso = new Date().toISOString();
    const { data: updated, error: updateError } = await db
      .from("exam_assignments")
      .update({
        status: "in_progress",
        started_at: existing.started_at ?? nowIso,
        updated_at: nowIso,
      })
      .eq("id", examAssignmentId)
      .select("*")
      .single();

    if (updateError) {
      return Response.json({ error: updateError.message }, { status: 500 });
    }

    return Response.json(
      { assignment: updated, message: "Evaluación iniciada en Modo Examen." },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (action === "report_incident") {
    const incidentReason =
      typeof body.incidentReason === "string" && body.incidentReason.trim().length >= 5
        ? body.incidentReason.trim()
        : "Falla técnica reportada durante el Modo Examen.";
    const nowIso = new Date().toISOString();

    const { data: updated, error: updateError } = await db
      .from("exam_assignments")
      .update({
        incident_reported: true,
        incident_reason: incidentReason,
        incident_reported_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", examAssignmentId)
      .select("*")
      .single();

    if (updateError) {
      return Response.json({ error: updateError.message }, { status: 500 });
    }

    try {
      await db.from("admin_audit_logs").insert({
        actor_auth_user_id: user.id,
        actor_email: existing.correo,
        target_auth_user_id: user.id,
        target_email: existing.correo,
        action: "exam_incident_reported",
        details: {
          exam_assignment_id: examAssignmentId,
          academy: existing.academy,
          scenario_id: existing.scenario_id,
          incident_reason: incidentReason,
        },
      });
    } catch {
      // Auditoría no bloqueante
    }

    return Response.json(
      {
        assignment: updated,
        message:
          "Incidencia técnica registrada. Un administrador deberá autorizar el reinicio de la evaluación.",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json({ error: "Acción no soportada." }, { status: 400 });
}
