import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import { getDisplayUserName } from "@/lib/admin/users-types";
import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { ACADEMY_LABEL_BY_ID } from "@/lib/domain/admin-scenarios";
import {
  computeAssignmentProgress,
  parseLearningModules,
  resolveAssignmentAcademy,
  type LearningAssignmentStatus,
  type LearningPathAdvisorOption,
  type LearningPathAssignmentView,
  type LearningPathCatalogItem,
} from "@/lib/learning/paths-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { db } = access;
  const [pathsRes, assignmentsRes, usersRes] = await Promise.all([
    db
      .from("learning_paths")
      .select("id, academy, academy_label, level, title, description, modules, is_active")
      .order("academy", { ascending: true })
      .order("level", { ascending: true }),
    db
      .from("learning_path_assignments")
      .select(
        "id, learning_path_id, advisor_id, user_id, auth_user_id, academy, team, team_id, module_statuses, progress_percent, status, due_at, completed_at, notes, created_at, updated_at",
      )
      .order("created_at", { ascending: false }),
    db
      .from("users")
      .select(
        "id, auth_user_id, nombres, apellidos, correo, equipo, team_id, rol, estado, academia_principal, academias_habilitadas",
      )
      .order("correo", { ascending: true }),
  ]);

  if (pathsRes.error) {
    return Response.json(
      { error: `No se pudieron cargar las rutas: ${pathsRes.error.message}` },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (assignmentsRes.error) {
    return Response.json(
      { error: `No se pudieron cargar las asignaciones: ${assignmentsRes.error.message}` },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  const paths: LearningPathCatalogItem[] = (pathsRes.data ?? []).map((row) => {
    const academy = normalizeAcademySlug(row.academy) ?? "atc";
    return {
      id: String(row.id),
      academy,
      academy_label: String(row.academy_label ?? ACADEMY_LABEL_BY_ID[academy]),
      level: String(row.level ?? ""),
      title: String(row.title ?? ""),
      description: String(row.description ?? ""),
      modules: parseLearningModules(row.modules),
      is_active: Boolean(row.is_active),
    };
  });
  const pathById = new Map(paths.map((p) => [p.id, p]));

  const userByAuthId = new Map<
    string,
    { name: string; email: string; equipo: string; team_id: string | null }
  >();
  const advisors: LearningPathAdvisorOption[] = [];

  for (const u of usersRes.data ?? []) {
    if (typeof u.auth_user_id !== "string" || !u.auth_user_id) continue;
    const displayName = getDisplayUserName({
      nombres: String(u.nombres ?? ""),
      apellidos: String(u.apellidos ?? ""),
      correo: String(u.correo ?? ""),
    });
    const name = displayName !== "Sin registrar" ? displayName : String(u.correo ?? "");
    userByAuthId.set(u.auth_user_id, {
      name,
      email: String(u.correo ?? ""),
      equipo: String(u.equipo ?? ""),
      team_id: typeof u.team_id === "string" ? u.team_id : null,
    });

    const isAdvisor = String(u.rol ?? "").trim().toLowerCase() === "asesor";
    const isActive = String(u.estado ?? "").trim().toLowerCase() === "activo";
    if (isAdvisor && isActive) {
      const primary = normalizeAcademySlug(u.academia_principal) ?? "atc";
      const enabled = Array.isArray(u.academias_habilitadas)
        ? Array.from(
            new Set(
              u.academias_habilitadas
                .map((item) => normalizeAcademySlug(item))
                .filter((item): item is AcademySlug => item !== null),
            ),
          )
        : [];
      advisors.push({
        id: String(u.id),
        auth_user_id: u.auth_user_id,
        name,
        correo: String(u.correo ?? ""),
        equipo: String(u.equipo ?? ""),
        team_id: typeof u.team_id === "string" ? u.team_id : null,
        academia_principal: primary,
        academias_habilitadas: enabled.length > 0 ? enabled : [primary],
      });
    }
  }

  const assignments: LearningPathAssignmentView[] = (assignmentsRes.data ?? []).map((row) => {
    const path = pathById.get(String(row.learning_path_id));
    const academy = resolveAssignmentAcademy(row.academy, path?.academy);
    const ownerAuthId =
      typeof row.auth_user_id === "string"
        ? row.auth_user_id
        : typeof row.user_id === "string"
          ? row.user_id
          : null;
    const userInfo = ownerAuthId ? userByAuthId.get(ownerAuthId) : undefined;
    const progress = computeAssignmentProgress(
      path?.modules ?? [],
      row.module_statuses,
      typeof row.status === "string" ? row.status : null,
      typeof row.completed_at === "string" ? row.completed_at : null,
    );

    return {
      id: String(row.id),
      learning_path_id: String(row.learning_path_id),
      path_title: path?.title ?? String(row.learning_path_id),
      path_level: path?.level ?? "—",
      path_description: path?.description ?? "",
      academy,
      academy_label: path?.academy_label ?? ACADEMY_LABEL_BY_ID[academy],
      advisor_id: String(row.advisor_id ?? ""),
      auth_user_id: ownerAuthId,
      advisor_name: userInfo?.name ?? String(row.advisor_id ?? "Asesor"),
      advisor_email: userInfo?.email ?? "",
      team: String(row.team ?? userInfo?.equipo ?? ""),
      team_id: typeof row.team_id === "string" ? row.team_id : (userInfo?.team_id ?? null),
      modules: progress.resolvedModules,
      completed_count: progress.completedCount,
      total_count: progress.totalCount,
      progress_percent: progress.progressPercent,
      status: progress.derivedStatus as LearningAssignmentStatus,
      due_at: typeof row.due_at === "string" ? row.due_at : null,
      completed_at: progress.completedAt,
      notes: typeof row.notes === "string" ? row.notes : null,
      created_at: String(row.created_at ?? ""),
      updated_at: String(row.updated_at ?? ""),
    };
  });

  return Response.json(
    { paths, assignments, advisors, source: "supabase" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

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
  const learningPathId =
    typeof payload.learning_path_id === "string" ? payload.learning_path_id.trim() : "";
  const targetAuthUserId =
    typeof payload.auth_user_id === "string" ? payload.auth_user_id.trim() : "";
  const assignByAcademy = Boolean(payload.assign_by_academy);
  const dueAt =
    typeof payload.due_at === "string" && payload.due_at.trim().length > 0
      ? payload.due_at.trim()
      : null;
  const notes =
    typeof payload.notes === "string" && payload.notes.trim().length > 0
      ? payload.notes.trim()
      : null;

  if (!learningPathId) {
    return Response.json({ error: "Selecciona una ruta de aprendizaje." }, { status: 400 });
  }

  const { db, actor } = access;

  const { data: pathRow, error: pathError } = await db
    .from("learning_paths")
    .select("id, academy, is_active")
    .eq("id", learningPathId)
    .maybeSingle();

  if (pathError) {
    return Response.json({ error: pathError.message }, { status: 500 });
  }
  if (!pathRow || !pathRow.is_active) {
    return Response.json(
      { error: "La ruta seleccionada no existe o está inactiva." },
      { status: 400 },
    );
  }

  const pathAcademy = normalizeAcademySlug(pathRow.academy);
  if (!pathAcademy) {
    return Response.json({ error: "La ruta no tiene una academia válida." }, { status: 400 });
  }

  let usersQuery = db
    .from("users")
    .select("id, auth_user_id, correo, equipo, team_id, rol, estado, academia_principal, academias_habilitadas")
    .eq("rol", "Asesor")
    .eq("estado", "Activo");

  if (!assignByAcademy) {
    if (!targetAuthUserId) {
      return Response.json(
        { error: "Selecciona un asesor o activa la asignación por academia." },
        { status: 400 },
      );
    }
    usersQuery = usersQuery.eq("auth_user_id", targetAuthUserId);
  }

  const { data: targetUsers, error: usersError } = await usersQuery;
  if (usersError) {
    return Response.json({ error: usersError.message }, { status: 500 });
  }

  const eligibleUsers = (targetUsers ?? []).filter((u) => {
    const primary = normalizeAcademySlug(u.academia_principal);
    const enabled = Array.isArray(u.academias_habilitadas)
      ? u.academias_habilitadas.map((item) => normalizeAcademySlug(item))
      : [];
    return primary === pathAcademy || enabled.includes(pathAcademy);
  });

  if (eligibleUsers.length === 0) {
    return Response.json(
      {
        error: assignByAcademy
          ? `No hay asesores activos habilitados en ${ACADEMY_LABEL_BY_ID[pathAcademy]}.`
          : `El asesor seleccionado no pertenece a la academia ${ACADEMY_LABEL_BY_ID[pathAcademy]}.`,
      },
      { status: 400 },
    );
  }

  const authIds = eligibleUsers
    .map((u) => u.auth_user_id)
    .filter((v): v is string => typeof v === "string" && v.length > 0);

  const { data: existingRows } = await db
    .from("learning_path_assignments")
    .select("auth_user_id, status")
    .eq("learning_path_id", learningPathId)
    .in("auth_user_id", authIds)
    .neq("status", "inactive");

  const alreadyAssigned = new Set(
    (existingRows ?? [])
      .map((r) => r.auth_user_id)
      .filter((v): v is string => typeof v === "string"),
  );

  const toInsert = eligibleUsers
    .filter((u) => typeof u.auth_user_id === "string" && !alreadyAssigned.has(u.auth_user_id))
    .map((u) => ({
      learning_path_id: learningPathId,
      advisor_id: String(u.correo ?? u.auth_user_id),
      user_id: u.auth_user_id,
      auth_user_id: u.auth_user_id,
      academy: pathAcademy,
      team: typeof u.equipo === "string" && u.equipo.trim().length > 0 ? u.equipo.trim() : null,
      team_id: typeof u.team_id === "string" ? u.team_id : null,
      module_statuses: {},
      progress_percent: 0,
      status: "assigned",
      assigned_by: actor.authUserId,
      due_at: dueAt,
      notes,
    }));

  if (toInsert.length === 0) {
    return Response.json(
      { error: "Los asesores seleccionados ya tienen esta ruta asignada activamente." },
      { status: 409 },
    );
  }

  const { data: inserted, error: insertError } = await db
    .from("learning_path_assignments")
    .insert(toInsert)
    .select("id");

  if (insertError) {
    return Response.json(
      { error: `No se pudo crear la asignación: ${insertError.message}` },
      { status: 500 },
    );
  }

  return Response.json(
    {
      createdCount: inserted?.length ?? toInsert.length,
      skippedCount: alreadyAssigned.size,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
