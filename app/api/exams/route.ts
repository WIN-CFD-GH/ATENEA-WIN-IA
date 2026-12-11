import { isValidAcademy, type ExamAssignmentItem } from "@/lib/auth/academies";
import {
  supabaseAdminConfigured,
  supabaseConfigured,
} from "@/lib/supabase/env";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function readTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export type ExamAdvisorUser = {
  auth_user_id: string | null;
  correo: string;
  nombres: string | null;
  apellidos: string | null;
  academia_principal: string | null;
};

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const includeUsers = url.searchParams.get("includeUsers") === "1";

  if (!supabaseConfigured()) {
    return jsonResponse(includeUsers ? { exams: [], users: [] } : { exams: [] }, 200);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ exams: [] }, 200);
  }

  const db = supabaseAdminConfigured() ? createSupabaseAdminClient() : supabase;

  const { data: corporateUser } = await db
    .from("users")
    .select("rol")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  const isManager =
    corporateUser?.rol === "Administrador" ||
    corporateUser?.rol === "Supervisor";

  let query = db
    .from("exam_assignments")
    .select("*")
    .order("created_at", { ascending: false });

  if (!isManager) {
    query = query
      .eq("auth_user_id", user.id)
      .in("status", ["pending", "in_progress"]);
  }

  const { data: exams, error } = await query;

  if (error) {
    // Gracefully return empty list if migration hasn't been applied yet.
    if (error.code === "42P01") {
      return jsonResponse(
        includeUsers && isManager ? { exams: [], users: [] } : { exams: [] },
        200,
      );
    }
    return jsonResponse({ error: error.message, exams: [] }, 500);
  }

  let users: ExamAdvisorUser[] | undefined;
  if (includeUsers && isManager) {
    const { data: advisorUsers, error: usersError } = await db
      .from("users")
      .select("auth_user_id, correo, nombres, apellidos, academia_principal")
      .eq("rol", "Asesor")
      .eq("estado", "Activo")
      .order("nombres", { ascending: true });

    if (usersError) {
      return jsonResponse(
        {
          error: usersError.message,
          exams: (exams ?? []) as ExamAssignmentItem[],
          users: [],
        },
        500,
      );
    }

    users = (advisorUsers ?? []) as ExamAdvisorUser[];
  }

  return jsonResponse(
    users !== undefined
      ? { exams: (exams ?? []) as ExamAssignmentItem[], users }
      : { exams: (exams ?? []) as ExamAssignmentItem[] },
    200,
  );
}

export async function POST(request: Request): Promise<Response> {
  if (!supabaseConfigured()) {
    return jsonResponse({ error: "Supabase no está configurado." }, 503);
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ error: "No autenticado." }, 401);
  }

  const db = supabaseAdminConfigured() ? createSupabaseAdminClient() : supabase;

  const { data: currentUser, error: roleError } = await db
    .from("users")
    .select("rol")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (roleError) {
    return jsonResponse({ error: roleError.message }, 500);
  }

  const isManager =
    currentUser?.rol === "Administrador" || currentUser?.rol === "Supervisor";
  if (!isManager) {
    return jsonResponse(
      { error: "Solo Administrador o Supervisor pueden asignar exámenes." },
      403,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse({ error: "El cuerpo debe ser JSON válido." }, 400);
  }

  if (typeof rawBody !== "object" || rawBody === null || Array.isArray(rawBody)) {
    return jsonResponse({ error: "Solicitud inválida." }, 400);
  }

  const record = rawBody as Record<string, unknown>;
  const targetAuthUserId = readOptionalString(record.auth_user_id);
  const targetCorreo = readOptionalString(record.correo)?.toLowerCase() ?? null;
  const academy = readTrimmedString(record.academy).toLowerCase();
  const title = readTrimmedString(record.title);
  const scenarioId = readOptionalString(record.scenario_id);
  const personaId = readOptionalString(record.persona_id);
  const scheduledAt = readOptionalString(record.scheduled_at);
  const dueAt = readOptionalString(record.due_at);
  const notes = readOptionalString(record.notes);
  const rawHostility = Number(record.hostility_level ?? 3);
  const hostilityLevel =
    Number.isFinite(rawHostility) && rawHostility >= 1 && rawHostility <= 7
      ? Math.trunc(rawHostility)
      : 3;

  if (!targetAuthUserId && !targetCorreo) {
    return jsonResponse(
      { error: "Debes indicar auth_user_id o correo del asesor." },
      400,
    );
  }
  if (!isValidAcademy(academy)) {
    return jsonResponse({ error: "La academia indicada no es válida." }, 400);
  }
  if (!title) {
    return jsonResponse(
      { error: "El título de la evaluación es obligatorio." },
      400,
    );
  }

  const targetQuery = db.from("users").select("auth_user_id, correo");
  const { data: targetUser, error: targetError } = targetAuthUserId
    ? await targetQuery.eq("auth_user_id", targetAuthUserId).maybeSingle()
    : await targetQuery.ilike("correo", targetCorreo!).maybeSingle();

  if (targetError) {
    return jsonResponse({ error: targetError.message }, 500);
  }

  if (!targetUser || !targetUser.auth_user_id) {
    return jsonResponse(
      { error: "Usuario destino no encontrado." },
      404,
    );
  }

  const { data: inserted, error: insertError } = await db
    .from("exam_assignments")
    .insert({
      auth_user_id: targetUser.auth_user_id,
      correo: targetUser.correo,
      academy,
      title,
      scenario_id: scenarioId,
      persona_id: personaId,
      status: "pending",
      assigned_by: user.id,
      scheduled_at: scheduledAt,
      due_at: dueAt,
      hostility_level: hostilityLevel,
      notes,
    })
    .select("*")
    .single();

  if (insertError) {
    return jsonResponse({ error: insertError.message }, 500);
  }

  return jsonResponse({ exam: inserted as ExamAssignmentItem }, 201);
}
