import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { ATC_SCENARIOS } from "@/lib/mock/atc-trainer";
import { PERSONAS } from "@/lib/mock/trainer";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function requireStrictAdmin(request: Request) {
  if (supabaseConfigured()) {
    const serverClient = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await serverClient.auth.getUser();
    if (error || !user) {
      return {
        ok: false as const,
        response: Response.json(
          { error: "No autenticado." },
          { status: 401, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
  }
  return requireAdminDatabaseAccess(request);
}

export async function GET(request: Request): Promise<Response> {
  const auth = await requireStrictAdmin(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const academyFilter = normalizeAcademySlug(searchParams.get("academy"));
  const statusFilter = searchParams.get("status");
  const advisorFilter = searchParams.get("advisorId");
  const teamFilter = searchParams.get("teamId");
  const supervisorFilter = searchParams.get("supervisorId");

  let query = auth.db
    .from("exam_assignments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (academyFilter) query = query.eq("academy", academyFilter);
  if (statusFilter && statusFilter !== "all") query = query.eq("status", statusFilter);
  if (advisorFilter && advisorFilter !== "all") query = query.eq("auth_user_id", advisorFilter);
  if (teamFilter && teamFilter !== "all") query = query.eq("team_id", teamFilter);
  if (supervisorFilter && supervisorFilter !== "all") {
    query = query.eq("supervisor_auth_user_id", supervisorFilter);
  }

  const [assignmentsRes, usersRes, teamsRes, dbScenariosRes] = await Promise.all([
    query,
    auth.db
      .from("users")
      .select(
        "id, auth_user_id, correo, nombres, apellidos, rol, estado, equipo, team_id, supervisor_auth_user_id, academia_principal, academias_habilitadas",
      )
      .eq("estado", "Activo")
      .order("nombres", { ascending: true }),
    auth.db.from("teams").select("id, name, academy").order("name", { ascending: true }),
    auth.db
      .from("scenarios")
      .select("id, title, academy, status")
      .eq("status", "active")
      .order("title", { ascending: true }),
  ]);

  if (assignmentsRes.error) {
    return Response.json({ error: assignmentsRes.error.message }, { status: 500 });
  }

  const allUsers = usersRes.data ?? [];
  const advisors = allUsers.filter(
    (u) => String(u.rol ?? "").trim().toLowerCase() === "asesor" && Boolean(u.auth_user_id),
  );
  const supervisors = allUsers.filter(
    (u) => String(u.rol ?? "").trim().toLowerCase() === "supervisor" && Boolean(u.auth_user_id),
  );

  // Unificar catálogo oficial de escenarios (BD + simuladores Comercial y ATC) sin duplicar IDs
  const scenarioMap = new Map<string, { id: string; title: string; academy: string }>();
  for (const s of dbScenariosRes.data ?? []) {
    const slug = normalizeAcademySlug(s.academy);
    if (slug && s.id && s.title) {
      scenarioMap.set(`${slug}:${s.id}`, { id: s.id, title: s.title, academy: slug });
    }
  }
  for (const p of PERSONAS) {
    scenarioMap.set(`comercial:${p.id}`, {
      id: p.id,
      title: `${p.name} · ${p.archetype}`,
      academy: "comercial",
    });
  }
  for (const s of ATC_SCENARIOS) {
    scenarioMap.set(`atc:${s.id}`, { id: s.id, title: s.title, academy: "atc" });
  }

  const assignments = assignmentsRes.data ?? [];
  const summary = {
    total: assignments.length,
    pending: assignments.filter((a) => a.status === "pending").length,
    inProgress: assignments.filter((a) => a.status === "in_progress").length,
    completed: assignments.filter((a) => a.status === "completed").length,
    cancelled: assignments.filter((a) => a.status === "cancelled").length,
    incidents: assignments.filter((a) => Boolean(a.incident_reported)).length,
  };

  return Response.json(
    {
      assignments,
      advisors,
      supervisors,
      teams: teamsRes.data ?? [],
      scenarios: Array.from(scenarioMap.values()),
      summary,
      openAiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireStrictAdmin(request);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const advisorAuthUserId =
    typeof body.auth_user_id === "string" ? body.auth_user_id.trim() : "";
  const academy = normalizeAcademySlug(body.academy);
  const scenarioId = typeof body.scenario_id === "string" ? body.scenario_id.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const scheduledAt =
    typeof body.scheduled_at === "string" && body.scheduled_at.trim() !== ""
      ? body.scheduled_at.trim()
      : null;
  const dueAt =
    typeof body.due_at === "string" && body.due_at.trim() !== "" ? body.due_at.trim() : null;
  const rawHostility = Number(body.hostility_level ?? 3);
  const hostilityLevel = Number.isFinite(rawHostility)
    ? Math.max(1, Math.min(7, Math.trunc(rawHostility)))
    : 3;
  const notes = typeof body.notes === "string" ? body.notes.trim() || null : null;

  if (!advisorAuthUserId || !academy || !scenarioId || !title) {
    return Response.json(
      { error: "Completa asesor, academia, escenario y nombre de la evaluación." },
      { status: 400 },
    );
  }

  const [{ data: advisorRow }, { data: identityRow }] = await Promise.all([
    auth.db
      .from("users")
      .select(
        "auth_user_id, correo, nombres, apellidos, equipo, team_id, supervisor_auth_user_id, academia_principal, academias_habilitadas",
      )
      .eq("auth_user_id", advisorAuthUserId)
      .maybeSingle(),
    auth.db
      .from("advisor_identities")
      .select("id, nombres, apellidos, tipo_documento, numero_documento, academia_principal")
      .eq("auth_user_id", advisorAuthUserId)
      .eq("status", "active")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (!advisorRow) {
    return Response.json({ error: "Asesor no encontrado en Supabase." }, { status: 404 });
  }

  // Verificar duplicado activo
  const { data: duplicate } = await auth.db
    .from("exam_assignments")
    .select("id, status")
    .eq("auth_user_id", advisorAuthUserId)
    .eq("academy", academy)
    .eq("scenario_id", scenarioId)
    .in("status", ["pending", "in_progress"])
    .limit(1)
    .maybeSingle();

  if (duplicate) {
    return Response.json(
      { error: "El asesor ya tiene una evaluación activa asignada para ese escenario y academia." },
      { status: 409 },
    );
  }

  const fullNameSnapshot = identityRow
    ? `${identityRow.nombres} ${identityRow.apellidos}`.trim()
    : `${advisorRow.nombres ?? ""} ${advisorRow.apellidos ?? ""}`.trim() || advisorRow.correo;
  const documentSnapshot = identityRow?.numero_documento
    ? `${identityRow.tipo_documento}: ${identityRow.numero_documento}`
    : null;
  const academySnapshot = identityRow?.academia_principal ?? advisorRow.academia_principal ?? academy;

  const { data: inserted, error: insertError } = await auth.db
    .from("exam_assignments")
    .insert({
      auth_user_id: advisorAuthUserId,
      correo: advisorRow.correo,
      academy,
      title,
      scenario_id: scenarioId,
      persona_id: academy === "comercial" ? scenarioId : null,
      status: "pending",
      assigned_by: auth.actor.authUserId,
      scheduled_at: scheduledAt,
      due_at: dueAt,
      hostility_level: hostilityLevel,
      notes,
      team_id: advisorRow.team_id ?? null,
      supervisor_auth_user_id: advisorRow.supervisor_auth_user_id ?? null,
      advisor_identity_id: identityRow?.id ?? null,
      advisor_full_name_snapshot: fullNameSnapshot,
      advisor_document_snapshot: documentSnapshot,
      advisor_academy_snapshot: academySnapshot,
    })
    .select("*")
    .single();

  if (insertError || !inserted) {
    return Response.json(
      { error: insertError?.message ?? "No se pudo asignar la evaluación." },
      { status: 500 },
    );
  }

  try {
    await auth.db.from("admin_audit_logs").insert({
      actor_auth_user_id: auth.actor.authUserId,
      actor_email: auth.actor.email,
      target_auth_user_id: advisorAuthUserId,
      target_email: advisorRow.correo,
      action: "assign_exam",
      details: {
        exam_assignment_id: inserted.id,
        title,
        academy,
        scenario_id: scenarioId,
        advisor_identity_id: identityRow?.id ?? null,
        advisor_full_name_snapshot: fullNameSnapshot,
      },
    });
  } catch {
    // Auditoría no bloqueante
  }

  return Response.json(
    { assignment: inserted, message: "Evaluación asignada correctamente en Modo Examen." },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireStrictAdmin(request);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const action = typeof body.action === "string" ? body.action.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";

  if (!id || !action) {
    return Response.json({ error: "Faltan parámetros id y action." }, { status: 400 });
  }

  const { data: existing, error: fetchError } = await auth.db
    .from("exam_assignments")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return Response.json({ error: "Evaluación no encontrada." }, { status: 404 });
  }

  const nowIso = new Date().toISOString();

  if (action === "cancel") {
    if (existing.status === "completed" || existing.status === "cancelled") {
      return Response.json(
        { error: "No se puede cancelar una evaluación ya finalizada o cancelada." },
        { status: 409 },
      );
    }

    const { data: updated, error: updateError } = await auth.db
      .from("exam_assignments")
      .update({
        status: "cancelled",
        cancelled_at: nowIso,
        cancelled_by: auth.actor.authUserId,
        cancelled_reason: reason || "Cancelada por el Administrador.",
        updated_at: nowIso,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateError) return Response.json({ error: updateError.message }, { status: 500 });

    try {
      await auth.db.from("admin_audit_logs").insert({
        actor_auth_user_id: auth.actor.authUserId,
        actor_email: auth.actor.email,
        target_auth_user_id: existing.auth_user_id,
        target_email: existing.correo,
        action: "cancel_exam",
        details: { exam_assignment_id: id, title: existing.title, reason: reason || "Sin motivo" },
      });
    } catch {
      // Auditoría no bloqueante
    }

    return Response.json(
      { assignment: updated, message: "Asignación de examen cancelada." },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (action === "authorize_restart") {
    if (existing.status === "completed" || existing.status === "cancelled") {
      return Response.json(
        { error: "No se puede autorizar reinicio sobre un examen finalizado o cancelado." },
        { status: 409 },
      );
    }

    const { data: updated, error: updateError } = await auth.db
      .from("exam_assignments")
      .update({
        status: "pending",
        started_at: null,
        incident_reported: false,
        restart_authorized_by: auth.actor.authUserId,
        restart_authorized_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateError) return Response.json({ error: updateError.message }, { status: 500 });

    try {
      await auth.db.from("admin_audit_logs").insert({
        actor_auth_user_id: auth.actor.authUserId,
        actor_email: auth.actor.email,
        target_auth_user_id: existing.auth_user_id,
        target_email: existing.correo,
        action: "authorize_exam_restart",
        details: {
          exam_assignment_id: id,
          title: existing.title,
          previous_incident: existing.incident_reason,
          reason: reason || "Reinicio autorizado por incidencia técnica.",
        },
      });
    } catch {
      // Auditoría no bloqueante
    }

    return Response.json(
      { assignment: updated, message: "Reinicio de evaluación autorizado correctamente." },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json({ error: "Acción no válida." }, { status: 400 });
}
