import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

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
  const deleteSessions = payload.deleteSessions === true;
  const userIds = Array.isArray(payload.userIds)
    ? payload.userIds.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    : [];

  if (userIds.length === 0) {
    return Response.json(
      { error: "Selecciona al menos una cuenta de asesor para resetear." },
      { status: 400 },
    );
  }

  const { db } = access;

  // Safeguard: bulk reset never resets Administrador accounts.
  const { data: targets, error: fetchError } = await db
    .from("users")
    .select("id, auth_user_id, rol, correo")
    .in("id", userIds);

  if (fetchError) {
    return Response.json({ error: fetchError.message }, { status: 500 });
  }

  const allowedTargets = (targets ?? []).filter(
    (u) => String(u.rol ?? "").trim().toLowerCase() !== "administrador",
  );

  if (allowedTargets.length === 0) {
    return Response.json(
      { error: "No hay cuentas de asesor o supervisor válidas en la selección (las cuentas Administrador están protegidas)." },
      { status: 400 },
    );
  }

  const allowedIds = allowedTargets.map((u) => u.id);
  const allowedAuthIds = allowedTargets
    .map((u) => u.auth_user_id)
    .filter((v): v is string => typeof v === "string" && v.length > 0);
  const nowIso = new Date().toISOString();

  const { error: updateError } = await db
    .from("users")
    .update({
      nombres: "",
      apellidos: "",
      tipo_documento: "DNI",
      numero_documento: null,
      cargo: "",
      equipo: "",
      primer_ingreso_completado: false,
      fecha_actualizacion: nowIso,
    })
    .in("id", allowedIds);

  if (updateError) {
    return Response.json(
      { error: `Error al resetear cuentas: ${updateError.message}` },
      { status: 500 },
    );
  }

  if (allowedAuthIds.length > 0) {
    await db
      .from("profiles")
      .update({ full_name: "", team: null, updated_at: nowIso })
      .in("id", allowedAuthIds);
  }

  let deletedSessionsCount = 0;
  if (deleteSessions && allowedAuthIds.length > 0) {
    const orFilter = allowedAuthIds
      .flatMap((authId) => [`user_id.eq.${authId}`, `auth_user_id.eq.${authId}`])
      .join(",");

    const { data: deletedRows, error: deleteError } = await db
      .from("practice_sessions")
      .delete()
      .or(orFilter)
      .select("id");

    if (deleteError) {
      return Response.json(
        {
          error: `Cuentas reseteadas, pero falló la eliminación de prácticas: ${deleteError.message}`,
          resetCount: allowedIds.length,
          deletedSessionsCount: 0,
        },
        { status: 500 },
      );
    }

    deletedSessionsCount = Array.isArray(deletedRows) ? deletedRows.length : 0;
  }

  return Response.json(
    {
      resetCount: allowedIds.length,
      skippedAdmins: (targets ?? []).length - allowedTargets.length,
      deletedSessionsCount,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
