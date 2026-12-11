import {
  isValidAcademy,
  normalizeAcademiesList,
  normalizeAcademy,
  type AcademyId,
} from "@/lib/auth/academies";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;
const ALLOWED_ROLES = new Set(["Administrador", "Supervisor", "Asesor"]);
const ALLOWED_STATES = new Set(["Activo", "Inactivo", "Pendiente"]);

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function maskDocument(doc: unknown): string {
  if (typeof doc !== "string" || doc.trim() === "") return "—";
  const clean = doc.trim();
  if (clean.length <= 4) return "****";
  return `${"*".repeat(clean.length - 4)}${clean.slice(-4)}`;
}

async function requireCorporateAdmin() {
  if (!supabaseConfigured() || !supabaseAdminConfigured()) {
    return { ok: false as const, response: jsonResponse({ error: "Supabase no configurado." }, 503) };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false as const, response: jsonResponse({ error: "No autenticado." }, 401) };
  }

  const admin = createSupabaseAdminClient();
  const { data: actor, error: actorError } = await admin
    .from("users")
    .select("id, correo, rol, estado")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (actorError || !actor) {
    return { ok: false as const, response: jsonResponse({ error: "Perfil no encontrado." }, 403) };
  }

  if (actor.rol !== "Administrador" || actor.estado !== "Activo") {
    return {
      ok: false as const,
      response: jsonResponse({ error: "Requiere rol Administrador activo." }, 403),
    };
  }

  return { ok: true as const, admin, actorId: user.id, actorEmail: actor.correo || user.email || "" };
}

export async function GET(): Promise<Response> {
  const auth = await requireCorporateAdmin();
  if (!auth.ok) return auth.response;

  const [{ data: users, error: usersError }, { data: history, error: historyError }] =
    await Promise.all([
      auth.admin
        .from("users")
        .select(
          "id, auth_user_id, nombres, apellidos, tipo_documento, numero_documento, correo, cargo, equipo, rol, estado, primer_ingreso_completado, academia_principal, academias_habilitadas, fecha_creacion, fecha_actualizacion",
        )
        .order("correo", { ascending: true }),
      auth.admin
        .from("user_academy_history")
        .select(
          "id, user_id, previous_academy, new_academy, previous_enabled, new_enabled, changed_by, changed_by_email, reason, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

  if (usersError) return jsonResponse({ error: usersError.message }, 500);
  if (historyError) return jsonResponse({ error: historyError.message }, 500);

  const safeUsers = (users ?? []).map((u) => ({
    ...u,
    numero_documento_masked: maskDocument(u.numero_documento),
    numero_documento: undefined,
    academia_principal: normalizeAcademy(u.academia_principal),
    academias_habilitadas: normalizeAcademiesList(
      u.academias_habilitadas,
      normalizeAcademy(u.academia_principal),
    ),
  }));

  return jsonResponse({ users: safeUsers, history: history ?? [] }, 200);
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireCorporateAdmin();
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Cuerpo JSON inválido." }, 400);
  }

  const userId = typeof body.userId === "string" ? body.userId.trim() : "";
  if (!userId) return jsonResponse({ error: "userId es obligatorio." }, 400);

  const { data: current, error: currentError } = await auth.admin
    .from("users")
    .select("id, academia_principal, academias_habilitadas, rol, estado")
    .eq("id", userId)
    .maybeSingle();

  if (currentError) return jsonResponse({ error: currentError.message }, 500);
  if (!current) return jsonResponse({ error: "Usuario no encontrado." }, 404);

  const nextPrincipalRaw =
    typeof body.academia_principal === "string"
      ? body.academia_principal.trim().toLowerCase()
      : current.academia_principal;
  if (!isValidAcademy(nextPrincipalRaw)) {
    return jsonResponse({ error: "Academia principal inválida." }, 400);
  }
  const nextPrincipal = normalizeAcademy(nextPrincipalRaw);

  const rawEnabled = Array.isArray(body.academias_habilitadas)
    ? body.academias_habilitadas
    : current.academias_habilitadas;
  const nextEnabled: AcademyId[] = Array.from(
    new Set([nextPrincipal, ...normalizeAcademiesList(rawEnabled, nextPrincipal)]),
  );

  const nextRol =
    typeof body.rol === "string" && ALLOWED_ROLES.has(body.rol) ? body.rol : current.rol;
  const nextEstado =
    typeof body.estado === "string" && ALLOWED_STATES.has(body.estado)
      ? body.estado
      : current.estado;
  const reason =
    typeof body.reason === "string" && body.reason.trim() !== ""
      ? body.reason.trim().slice(0, 300)
      : "Actualización administrativa";

  const academyChanged =
    current.academia_principal !== nextPrincipal ||
    JSON.stringify(current.academias_habilitadas) !== JSON.stringify(nextEnabled);

  const { data: updated, error: updateError } = await auth.admin
    .from("users")
    .update({
      academia_principal: nextPrincipal,
      academias_habilitadas: nextEnabled,
      rol: nextRol,
      estado: nextEstado,
    })
    .eq("id", userId)
    .select(
      "id, auth_user_id, nombres, apellidos, tipo_documento, correo, cargo, equipo, rol, estado, primer_ingreso_completado, academia_principal, academias_habilitadas, fecha_actualizacion",
    )
    .maybeSingle();

  if (updateError) return jsonResponse({ error: updateError.message }, 500);

  if (academyChanged) {
    await auth.admin.from("user_academy_history").insert({
      user_id: userId,
      previous_academy: current.academia_principal,
      new_academy: nextPrincipal,
      previous_enabled: current.academias_habilitadas,
      new_enabled: nextEnabled,
      changed_by: auth.actorId,
      changed_by_email: auth.actorEmail,
      reason,
    });
  }

  return jsonResponse({ user: updated }, 200);
}
