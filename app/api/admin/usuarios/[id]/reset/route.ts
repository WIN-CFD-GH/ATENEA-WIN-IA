import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * RFC-0052: "Reiniciar perfil del asesor"
 * - Conserva correo corporativo y rol Asesor.
 * - Archiva la identidad actual en advisor_identities.
 * - Vincula prácticas, evaluaciones y certificaciones históricas a esa identidad (NO elimina nada).
 * - Limpia datos personales del perfil activo y marca primer_ingreso_completado = false.
 * - Invalida sesiones anteriores en Supabase Auth.
 * - Registra auditoría completa en admin_audit_logs.
 */
export async function POST(request: Request, context: RouteContext): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { id } = await context.params;
  if (!id || id.trim().length === 0) {
    return Response.json({ error: "ID de usuario inválido." }, { status: 400 });
  }

  const { db, actor } = access;

  const { data: existing, error: fetchError } = await db
    .from("users")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return Response.json({ error: fetchError.message }, { status: 500 });
  }
  if (!existing) {
    return Response.json({ error: "Usuario no encontrado." }, { status: 404 });
  }

  // Protect Administrador accounts from accidental profile reset
  if (String(existing.rol ?? "").trim().toLowerCase() === "administrador") {
    return Response.json(
      { error: "Las cuentas con rol Administrador están protegidas y no pueden reiniciarse desde esta acción." },
      { status: 400 },
    );
  }

  const nowIso = new Date().toISOString();
  const fullNameSnapshot = `${String(existing.nombres ?? "")} ${String(existing.apellidos ?? "")}`.trim();
  const docSnapshot = existing.numero_documento
    ? `${String(existing.tipo_documento ?? "DNI")} ${String(existing.numero_documento)}`.trim()
    : null;
  const academySnapshot = String(existing.academia_principal ?? "atc");

  // 1. Archive existing active identity (or create one if the user had data without an active row)
  let archivedIdentityId: string | null = null;
  const { data: activeIdentity } = await db
    .from("advisor_identities")
    .select("id")
    .eq("auth_user_id", existing.auth_user_id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (activeIdentity?.id) {
    const { data: archivedRow } = await db
      .from("advisor_identities")
      .update({
        nombres: String(existing.nombres ?? ""),
        apellidos: String(existing.apellidos ?? ""),
        tipo_documento: String(existing.tipo_documento ?? "DNI"),
        numero_documento: existing.numero_documento ?? null,
        cargo: String(existing.cargo ?? ""),
        equipo: String(existing.equipo ?? ""),
        academia_principal: academySnapshot,
        status: "archived",
        archived_at: nowIso,
        archived_by: actor.authUserId,
        archived_by_email: actor.email ?? "admin@atenea",
      })
      .eq("id", activeIdentity.id)
      .select("id")
      .single();
    archivedIdentityId = archivedRow?.id ?? activeIdentity.id;
  } else if (
    fullNameSnapshot.length > 0 ||
    existing.numero_documento ||
    existing.primer_ingreso_completado
  ) {
    const { data: createdIdentity } = await db
      .from("advisor_identities")
      .insert({
        auth_user_id: existing.auth_user_id,
        generic_user_id: existing.id,
        correo_generico: existing.correo,
        nombres: String(existing.nombres ?? ""),
        apellidos: String(existing.apellidos ?? ""),
        tipo_documento: String(existing.tipo_documento ?? "DNI"),
        numero_documento: existing.numero_documento ?? null,
        cargo: String(existing.cargo ?? ""),
        equipo: String(existing.equipo ?? ""),
        academia_principal: academySnapshot,
        started_at: existing.fecha_actualizacion ?? existing.fecha_creacion ?? nowIso,
        archived_at: nowIso,
        archived_by: actor.authUserId,
        archived_by_email: actor.email ?? "admin@atenea",
        status: "archived",
      })
      .select("id")
      .single();
    archivedIdentityId = createdIdentity?.id ?? null;
  }

  // 2. Link any unlinked historical records (NO DELETION!) to the archived advisor identity
  let linkedSessionsCount = 0;
  let linkedExamsCount = 0;
  let linkedCertsCount = 0;

  if (archivedIdentityId && existing.auth_user_id) {
    const { data: updatedSessions } = await db
      .from("practice_sessions")
      .update({
        advisor_identity_id: archivedIdentityId,
        advisor_full_name_snapshot: fullNameSnapshot || null,
        advisor_document_snapshot: docSnapshot,
        advisor_academy_snapshot: academySnapshot,
      })
      .or(`user_id.eq.${existing.auth_user_id},auth_user_id.eq.${existing.auth_user_id}`)
      .is("advisor_identity_id", null)
      .select("id");
    linkedSessionsCount = Array.isArray(updatedSessions) ? updatedSessions.length : 0;

    const { data: updatedExams } = await db
      .from("exam_assignments")
      .update({
        advisor_identity_id: archivedIdentityId,
        advisor_full_name_snapshot: fullNameSnapshot || null,
        advisor_document_snapshot: docSnapshot,
        advisor_academy_snapshot: academySnapshot,
      })
      .eq("auth_user_id", existing.auth_user_id)
      .is("advisor_identity_id", null)
      .select("id");
    linkedExamsCount = Array.isArray(updatedExams) ? updatedExams.length : 0;

    const { data: updatedCerts } = await db
      .from("certifications")
      .update({
        advisor_identity_id: archivedIdentityId,
        advisor_full_name_snapshot: fullNameSnapshot || null,
        advisor_document_snapshot: docSnapshot,
        advisor_academy_snapshot: academySnapshot,
      })
      .or(`user_id.eq.${existing.auth_user_id},auth_user_id.eq.${existing.auth_user_id}`)
      .is("advisor_identity_id", null)
      .select("id");
    linkedCertsCount = Array.isArray(updatedCerts) ? updatedCerts.length : 0;
  }

  // 3. Reset active personal data while preserving correo and rol Asesor.
  // Note: academia_principal retains a valid DB check-constraint slug ('atc') so the
  // next advisor is never blocked at login before completing /primer-ingreso.
  const { data: updated, error: updateError } = await db
    .from("users")
    .update({
      nombres: "",
      apellidos: "",
      tipo_documento: "DNI",
      numero_documento: null,
      cargo: "",
      equipo: "",
      rol: "Asesor",
      academia_principal: "atc",
      academias_habilitadas: ["atc"],
      primer_ingreso_completado: false,
      fecha_actualizacion: nowIso,
    })
    .eq("id", id)
    .select(
      "id, auth_user_id, nombres, apellidos, tipo_documento, numero_documento, correo, cargo, equipo, rol, estado, primer_ingreso_completado, fecha_creacion, fecha_actualizacion, academia_principal, academias_habilitadas, supervisor_auth_user_id",
    )
    .single();

  if (updateError) {
    return Response.json(
      { error: `No se pudieron reiniciar los datos del usuario: ${updateError.message}` },
      { status: 500 },
    );
  }

  // Sync profiles table (best-effort)
  if (existing.auth_user_id) {
    await db
      .from("profiles")
      .update({ full_name: "", team: null, role: "asesor", updated_at: nowIso })
      .eq("id", existing.auth_user_id);
  }

  // 4. Invalidate previous active sessions in Supabase Auth (best-effort)
  let sessionsInvalidated = false;
  if (existing.auth_user_id) {
    try {
      const signOutRes = await db.auth.admin.signOut(existing.auth_user_id, "global");
      sessionsInvalidated = !signOutRes.error;
    } catch {
      sessionsInvalidated = false;
    }
  }

  // 5. Register audit log entry
  await db.from("admin_audit_logs").insert({
    admin_auth_user_id: actor.authUserId,
    admin_email: actor.email ?? "admin@atenea",
    target_user_id: existing.id,
    target_auth_user_id: existing.auth_user_id,
    target_email: existing.correo,
    action: "reset_profile",
    details: {
      archivedIdentityId,
      previousAdvisor: fullNameSnapshot || null,
      previousDocument: docSnapshot,
      previousTeam: existing.equipo || null,
      previousAcademy: academySnapshot,
      preservedRecords: {
        newlyLinkedSessions: linkedSessionsCount,
        newlyLinkedExams: linkedExamsCount,
        newlyLinkedCertifications: linkedCertsCount,
      },
      sessionsInvalidated,
    },
  });

  return Response.json(
    {
      user: updated,
      reset: true,
      archivedIdentityId,
      previousAdvisor: fullNameSnapshot,
      sessionsInvalidated,
      preserved: {
        newlyLinkedSessions: linkedSessionsCount,
        newlyLinkedExams: linkedExamsCount,
        newlyLinkedCertifications: linkedCertsCount,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
