import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import type { LearningModuleStatus } from "@/lib/domain/learning-paths";
import {
  computeAssignmentProgress,
  parseLearningModules,
  resolveAssignmentAcademy,
  type LearningPathAssignmentView,
} from "@/lib/learning/paths-types";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getAuthenticatedUserContext() {
  if (!supabaseConfigured()) {
    return { ok: false as const, status: 503, error: "Supabase no configurado." };
  }
  const server = await createSupabaseServerClient();
  const { data: authData, error: authError } = await server.auth.getUser();
  if (authError || !authData.user) {
    return { ok: false as const, status: 401, error: "Sesión no autenticada." };
  }

  const db = createSupabaseAdminClient() ?? server;
  const { data: userRow } = await db
    .from("users")
    .select("id, auth_user_id, nombres, apellidos, correo, equipo, team_id, rol, estado, academia_principal, academias_habilitadas")
    .eq("auth_user_id", authData.user.id)
    .maybeSingle();

  const roleLower = String(userRow?.rol ?? "Asesor").trim().toLowerCase();
  const primary = normalizeAcademySlug(userRow?.academia_principal) ?? "atc";
  const enabledRaw = Array.isArray(userRow?.academias_habilitadas)
    ? Array.from(
        new Set(
          userRow.academias_habilitadas
            .map((item) => normalizeAcademySlug(item))
            .filter((item): item is AcademySlug => item !== null),
        ),
      )
    : [];
  const enabledAcademies =
    roleLower === "administrador"
      ? (["comercial", "atc", "fidelizaciones", "reclamos", "atencion-tecnologica"] as AcademySlug[])
      : enabledRaw.length > 0
        ? enabledRaw
        : [primary];

  return {
    ok: true as const,
    db,
    authUserId: authData.user.id,
    roleLower,
    enabledAcademies,
    userRow,
  };
}

export async function GET(): Promise<Response> {
  const ctx = await getAuthenticatedUserContext();
  if (!ctx.ok) {
    return Response.json({ error: ctx.error, assignments: [] }, { status: ctx.status });
  }

  const { db, authUserId, roleLower, enabledAcademies, userRow } = ctx;
  const [pathsRes, assignmentsRes] = await Promise.all([
    db
      .from("learning_paths")
      .select("id, academy, academy_label, level, title, description, modules, is_active")
      .eq("is_active", true),
    db
      .from("learning_path_assignments")
      .select(
        "id, learning_path_id, advisor_id, user_id, auth_user_id, academy, team, team_id, module_statuses, progress_percent, status, due_at, completed_at, notes, created_at, updated_at",
      )
      .or(`auth_user_id.eq.${authUserId},user_id.eq.${authUserId}`)
      .neq("status", "inactive")
      .order("created_at", { ascending: false }),
  ]);

  if (assignmentsRes.error) {
    return Response.json(
      { error: `No se pudieron cargar tus rutas: ${assignmentsRes.error.message}` },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  const pathById = new Map(
    (pathsRes.data ?? []).map((row) => [
      String(row.id),
      {
        id: String(row.id),
        academy: normalizeAcademySlug(row.academy) ?? "atc",
        academy_label: String(row.academy_label ?? ""),
        level: String(row.level ?? ""),
        title: String(row.title ?? ""),
        description: String(row.description ?? ""),
        modules: parseLearningModules(row.modules),
      },
    ]),
  );

  const advisorName =
    [userRow?.nombres, userRow?.apellidos]
      .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
      .join(" ")
      .trim() || String(userRow?.correo ?? "Asesor");

  const assignments: LearningPathAssignmentView[] = [];
  for (const row of assignmentsRes.data ?? []) {
    const path = pathById.get(String(row.learning_path_id));
    if (!path) continue;
    const academy = resolveAssignmentAcademy(row.academy, path.academy);
    // Segregación estricta por academia habilitada (salvo Administrador)
    if (roleLower !== "administrador" && !enabledAcademies.includes(academy)) {
      continue;
    }

    const progress = computeAssignmentProgress(
      path.modules,
      row.module_statuses,
      typeof row.status === "string" ? row.status : null,
      typeof row.completed_at === "string" ? row.completed_at : null,
    );

    assignments.push({
      id: String(row.id),
      learning_path_id: String(row.learning_path_id),
      path_title: path.title,
      path_level: path.level,
      path_description: path.description,
      academy,
      academy_label: path.academy_label || ACADEMY_LABEL_BY_ID[academy],
      advisor_id: String(row.advisor_id ?? ""),
      auth_user_id: authUserId,
      advisor_name: advisorName,
      advisor_email: String(userRow?.correo ?? ""),
      team: String(row.team ?? userRow?.equipo ?? ""),
      team_id: typeof row.team_id === "string" ? row.team_id : (userRow?.team_id ?? null),
      modules: progress.resolvedModules,
      completed_count: progress.completedCount,
      total_count: progress.totalCount,
      progress_percent: progress.progressPercent,
      status: progress.derivedStatus,
      due_at: typeof row.due_at === "string" ? row.due_at : null,
      completed_at: progress.completedAt,
      notes: typeof row.notes === "string" ? row.notes : null,
      created_at: String(row.created_at ?? ""),
      updated_at: String(row.updated_at ?? ""),
    });
  }

  return Response.json(
    { assignments, source: "supabase" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request): Promise<Response> {
  const ctx = await getAuthenticatedUserContext();
  if (!ctx.ok) {
    return Response.json({ error: ctx.error }, { status: ctx.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const assignmentId =
    typeof payload.assignmentId === "string" ? payload.assignmentId.trim() : "";
  const moduleId = typeof payload.moduleId === "string" ? payload.moduleId.trim() : "";
  const nextStatus = payload.status as LearningModuleStatus;

  if (
    !assignmentId ||
    !moduleId ||
    (nextStatus !== "pending" && nextStatus !== "in_progress" && nextStatus !== "completed")
  ) {
    return Response.json({ error: "Parámetros de módulo inválidos." }, { status: 400 });
  }

  const { db, authUserId, roleLower, enabledAcademies } = ctx;
  const { data: existing, error: fetchError } = await db
    .from("learning_path_assignments")
    .select("id, learning_path_id, auth_user_id, user_id, academy, module_statuses, status, completed_at")
    .eq("id", assignmentId)
    .maybeSingle();

  if (fetchError) {
    return Response.json({ error: fetchError.message }, { status: 500 });
  }
  if (!existing || existing.status === "inactive") {
    return Response.json({ error: "Asignación no encontrada." }, { status: 404 });
  }
  if (existing.auth_user_id !== authUserId && existing.user_id !== authUserId) {
    return Response.json({ error: "No autorizado para modificar esta ruta." }, { status: 403 });
  }

  const { data: pathRow } = await db
    .from("learning_paths")
    .select("id, academy, modules")
    .eq("id", existing.learning_path_id)
    .maybeSingle();

  if (!pathRow) {
    return Response.json({ error: "Ruta de aprendizaje no encontrada." }, { status: 404 });
  }

  const academy = resolveAssignmentAcademy(existing.academy, pathRow.academy);
  if (roleLower !== "administrador" && !enabledAcademies.includes(academy)) {
    return Response.json({ error: "Academia no habilitada para este usuario." }, { status: 403 });
  }

  const modules = parseLearningModules(pathRow.modules);
  if (!modules.some((m) => m.id === moduleId)) {
    return Response.json({ error: "El módulo indicado no pertenece a esta ruta." }, { status: 400 });
  }

  const currentProgress = computeAssignmentProgress(
    modules,
    existing.module_statuses,
    existing.status,
    existing.completed_at,
  );
  const nextStatuses = {
    ...currentProgress.normalizedStatuses,
    [moduleId]: {
      status: nextStatus,
      completedAt: nextStatus === "completed" ? new Date().toISOString() : null,
    },
  };

  const recalculated = computeAssignmentProgress(
    modules,
    nextStatuses,
    existing.status,
    existing.completed_at,
  );

  const { error: updateError } = await db
    .from("learning_path_assignments")
    .update({
      module_statuses: recalculated.normalizedStatuses,
      progress_percent: recalculated.progressPercent,
      status: recalculated.derivedStatus,
      completed_at: recalculated.completedAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", assignmentId);

  if (updateError) {
    return Response.json({ error: updateError.message }, { status: 500 });
  }

  return Response.json(
    {
      assignmentId,
      progress_percent: recalculated.progressPercent,
      completed_count: recalculated.completedCount,
      total_count: recalculated.totalCount,
      status: recalculated.derivedStatus,
      completed_at: recalculated.completedAt,
      modules: recalculated.resolvedModules,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
