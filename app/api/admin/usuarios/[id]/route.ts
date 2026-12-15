import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import {
  fromDbAcademySlug,
  getDisplayUserName,
  normalizeDocumentType,
  normalizeRoleLabel,
  normalizeStatusLabel,
  toDbAcademySlug,
  VALID_ACADEMY_SLUGS,
} from "@/lib/admin/users-types";
import type { AcademySlug } from "@/lib/domain/academies";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { id } = await context.params;
  if (!id || id.trim().length === 0) {
    return Response.json({ error: "ID de usuario inválido." }, { status: 400 });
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

  const updates: Record<string, unknown> = {
    fecha_actualizacion: new Date().toISOString(),
  };

  if (typeof payload.nombres === "string") updates.nombres = payload.nombres.trim();
  if (typeof payload.apellidos === "string") updates.apellidos = payload.apellidos.trim();
  if (payload.tipo_documento !== undefined) {
    const docType = normalizeDocumentType(payload.tipo_documento);
    if (!docType) {
      return Response.json({ error: "Tipo de documento inválido (DNI, CE o PTP)." }, { status: 400 });
    }
    updates.tipo_documento = docType;
  }
  if (payload.numero_documento === null) {
    updates.numero_documento = null;
  } else if (typeof payload.numero_documento === "string") {
    const cleanDoc = payload.numero_documento.trim();
    updates.numero_documento = cleanDoc.length > 0 ? cleanDoc : null;
  }
  if (typeof payload.cargo === "string") updates.cargo = payload.cargo.trim();

  // RFC-0054: Independent Team management (public.teams -> team_id + synced equipo text)
  const previousTeamId = typeof existing.team_id === "string" ? existing.team_id : null;
  const previousTeamName =
    typeof existing.equipo === "string" && existing.equipo.trim().length > 0
      ? existing.equipo.trim()
      : null;
  let teamChanged = false;
  let nextTeamId: string | null = previousTeamId;
  let nextTeamName: string | null = previousTeamName;

  if ("team_id" in payload) {
    if (payload.team_id === null || payload.team_id === "") {
      nextTeamId = null;
      nextTeamName = null;
      updates.team_id = null;
      updates.equipo = "";
      teamChanged = previousTeamId !== null || previousTeamName !== null;
    } else if (typeof payload.team_id === "string") {
      const requestedTeamId = payload.team_id.trim();
      const { data: teamRow, error: teamError } = await db
        .from("teams")
        .select("id, name, active")
        .eq("id", requestedTeamId)
        .maybeSingle();

      if (teamError) {
        return Response.json(
          { error: `No se pudo validar el equipo: ${teamError.message}` },
          { status: 500 },
        );
      }
      if (!teamRow) {
        return Response.json(
          { error: "El equipo seleccionado no existe en el catálogo de Supabase." },
          { status: 400 },
        );
      }
      if (!teamRow.active && requestedTeamId !== previousTeamId) {
        return Response.json(
          { error: "El equipo seleccionado está inactivo." },
          { status: 400 },
        );
      }

      nextTeamId = String(teamRow.id);
      nextTeamName = String(teamRow.name);
      updates.team_id = nextTeamId;
      updates.equipo = nextTeamName;
      teamChanged = nextTeamId !== previousTeamId || nextTeamName !== previousTeamName;
    } else {
      return Response.json({ error: "Identificador de equipo inválido." }, { status: 400 });
    }
  } else if (typeof payload.equipo === "string") {
    const cleanTeam = payload.equipo.trim();
    updates.equipo = cleanTeam;
    nextTeamName = cleanTeam.length > 0 ? cleanTeam : null;
    teamChanged = nextTeamName !== previousTeamName;
  }

  // RFC-0054: Independent Supervisor management (strictly active users with role Supervisor)
  const previousSupervisorId =
    typeof existing.supervisor_auth_user_id === "string"
      ? existing.supervisor_auth_user_id
      : null;
  let previousSupervisorName: string | null = null;
  let newSupervisorName: string | null = null;
  let supervisorChanged = false;
  let nextSupervisorId: string | null = previousSupervisorId;

  if ("supervisor_auth_user_id" in payload) {
    if (previousSupervisorId) {
      const { data: prevSup } = await db
        .from("users")
        .select("nombres, apellidos, correo")
        .eq("auth_user_id", previousSupervisorId)
        .maybeSingle();
      if (prevSup) {
        const display = getDisplayUserName({
          nombres: String(prevSup.nombres ?? ""),
          apellidos: String(prevSup.apellidos ?? ""),
          correo: String(prevSup.correo ?? ""),
        });
        previousSupervisorName =
          display !== "Sin registrar" ? display : String(prevSup.correo ?? "");
      }
    }

    if (payload.supervisor_auth_user_id === null || payload.supervisor_auth_user_id === "") {
      nextSupervisorId = null;
      newSupervisorName = null;
      updates.supervisor_auth_user_id = null;
      supervisorChanged = previousSupervisorId !== null;
    } else if (typeof payload.supervisor_auth_user_id === "string") {
      const requestedSupId = payload.supervisor_auth_user_id.trim();
      if (requestedSupId === existing.auth_user_id) {
        return Response.json(
          { error: "Un usuario no puede ser su propio supervisor." },
          { status: 400 },
        );
      }

      const { data: supRow, error: supError } = await db
        .from("users")
        .select("auth_user_id, nombres, apellidos, correo, rol, estado")
        .eq("auth_user_id", requestedSupId)
        .maybeSingle();

      if (supError) {
        return Response.json(
          { error: `No se pudo validar el supervisor: ${supError.message}` },
          { status: 500 },
        );
      }
      if (!supRow) {
        return Response.json(
          { error: "El supervisor seleccionado no existe." },
          { status: 400 },
        );
      }

      const supRole = String(supRow.rol ?? "").trim().toLowerCase();
      const supStatus = String(supRow.estado ?? "").trim().toLowerCase();
      if (supRole !== "supervisor" || supStatus !== "activo") {
        return Response.json(
          {
            error:
              "Solo se pueden asignar usuarios habilitados (Activo) con rol Supervisor.",
          },
          { status: 400 },
        );
      }

      const display = getDisplayUserName({
        nombres: String(supRow.nombres ?? ""),
        apellidos: String(supRow.apellidos ?? ""),
        correo: String(supRow.correo ?? ""),
      });
      nextSupervisorId = String(supRow.auth_user_id);
      newSupervisorName = display !== "Sin registrar" ? display : String(supRow.correo ?? "");
      updates.supervisor_auth_user_id = nextSupervisorId;
      supervisorChanged = nextSupervisorId !== previousSupervisorId;
    } else {
      return Response.json({ error: "Identificador de supervisor inválido." }, { status: 400 });
    }
  }

  if (typeof payload.primer_ingreso_completado === "boolean") {
    updates.primer_ingreso_completado = payload.primer_ingreso_completado;
  }

  if (payload.rol !== undefined) {
    const normalizedRole = normalizeRoleLabel(payload.rol);
    if (!normalizedRole) {
      return Response.json(
        { error: "Rol inválido. Usa Administrador, Supervisor o Asesor." },
        { status: 400 },
      );
    }
    updates.rol = normalizedRole;
  }

  let statusChangedTo: "Activo" | "Inactivo" | null = null;
  if (payload.estado !== undefined) {
    const normalizedStatus = normalizeStatusLabel(payload.estado);
    if (!normalizedStatus) {
      return Response.json(
        { error: "Estado inválido. Usa Activo o Inactivo." },
        { status: 400 },
      );
    }
    if (normalizedStatus !== existing.estado) {
      statusChangedTo = normalizedStatus;
    }
    updates.estado = normalizedStatus;
  }

  let academyChanged = false;
  let nextPrimaryAcademy: AcademySlug = fromDbAcademySlug(existing.academia_principal);
  let nextEnabledAcademies: AcademySlug[] = Array.isArray(existing.academias_habilitadas)
    ? Array.from(new Set<AcademySlug>(existing.academias_habilitadas.map(fromDbAcademySlug)))
    : [nextPrimaryAcademy];

  if (payload.academia_principal !== undefined) {
    const normalizedPrimary = fromDbAcademySlug(payload.academia_principal);
    if (!VALID_ACADEMY_SLUGS.includes(normalizedPrimary)) {
      return Response.json({ error: "Academia principal inválida." }, { status: 400 });
    }
    nextPrimaryAcademy = normalizedPrimary;
    updates.academia_principal = toDbAcademySlug(nextPrimaryAcademy);
    academyChanged = toDbAcademySlug(nextPrimaryAcademy) !== existing.academia_principal;
  }

  if (Array.isArray(payload.academias_habilitadas)) {
    const filtered = payload.academias_habilitadas
      .map((item) => fromDbAcademySlug(item))
      .filter((item): item is AcademySlug => VALID_ACADEMY_SLUGS.includes(item));
    const unique = Array.from(new Set<AcademySlug>([nextPrimaryAcademy, ...filtered]));
    nextEnabledAcademies = unique;
    updates.academias_habilitadas = unique.map(toDbAcademySlug);

    const prevEnabled = Array.isArray(existing.academias_habilitadas)
      ? [...existing.academias_habilitadas].sort().join(",")
      : "";
    const currEnabled = [...unique.map(toDbAcademySlug)].sort().join(",");
    if (prevEnabled !== currEnabled) {
      academyChanged = true;
    }
  } else if (academyChanged && !nextEnabledAcademies.includes(nextPrimaryAcademy)) {
    nextEnabledAcademies = Array.from(
      new Set<AcademySlug>([nextPrimaryAcademy, ...nextEnabledAcademies]),
    );
    updates.academias_habilitadas = nextEnabledAcademies.map(toDbAcademySlug);
  }

  const { data: updated, error: updateError } = await db
    .from("users")
    .update(updates)
    .eq("id", id)
    .select(
      "id, auth_user_id, nombres, apellidos, tipo_documento, numero_documento, correo, cargo, team_id, equipo, rol, estado, primer_ingreso_completado, fecha_creacion, fecha_actualizacion, academia_principal, academias_habilitadas, supervisor_auth_user_id",
    )
    .single();

  if (updateError) {
    return Response.json(
      { error: `No se pudo actualizar el usuario: ${updateError.message}` },
      { status: 500 },
    );
  }

  const reason =
    typeof payload.reason === "string" && payload.reason.trim().length > 0
      ? payload.reason.trim()
      : "Actualización desde Gestión de Usuarios";

  if (academyChanged) {
    await db.from("user_academy_history").insert({
      user_id: existing.id,
      previous_academy: existing.academia_principal ?? null,
      new_academy: toDbAcademySlug(nextPrimaryAcademy),
      previous_enabled: Array.isArray(existing.academias_habilitadas)
        ? existing.academias_habilitadas
        : [],
      new_enabled: nextEnabledAcademies.map(toDbAcademySlug),
      changed_by: actor.authUserId,
      changed_by_email: actor.email ?? "admin@atenea",
      reason,
    });
  }

  // Keep active advisor_identities row synchronized if present
  if (
    updated.primer_ingreso_completado &&
    (updates.nombres !== undefined ||
      updates.apellidos !== undefined ||
      updates.tipo_documento !== undefined ||
      updates.numero_documento !== undefined ||
      updates.cargo !== undefined ||
      updates.equipo !== undefined ||
      updates.academia_principal !== undefined)
  ) {
    await db
      .from("advisor_identities")
      .update({
        nombres: String(updated.nombres ?? ""),
        apellidos: String(updated.apellidos ?? ""),
        tipo_documento: String(updated.tipo_documento ?? "DNI"),
        numero_documento: updated.numero_documento ?? null,
        cargo: String(updated.cargo ?? ""),
        equipo: String(updated.equipo ?? ""),
        academia_principal: String(updated.academia_principal ?? "atc"),
      })
      .eq("auth_user_id", existing.auth_user_id)
      .eq("status", "active");
  }

  // RFC-0052 & RFC-0054 Audit log
  const action = statusChangedTo
    ? statusChangedTo === "Activo"
      ? "activate_user"
      : "deactivate_user"
    : teamChanged && supervisorChanged
      ? "change_team_and_supervisor"
      : teamChanged
        ? "change_team"
        : supervisorChanged
          ? "change_supervisor"
          : academyChanged
            ? "change_academy"
            : "edit_user";

  await db.from("admin_audit_logs").insert({
    admin_auth_user_id: actor.authUserId,
    admin_email: actor.email ?? "admin@atenea",
    target_user_id: existing.id,
    target_auth_user_id: existing.auth_user_id,
    target_email: existing.correo,
    action,
    details: {
      reason,
      changedFields: Object.keys(updates).filter((k) => k !== "fecha_actualizacion"),
      ...(teamChanged
        ? {
            previousTeamId,
            newTeamId: nextTeamId,
            previousTeam: previousTeamName,
            newTeam: nextTeamName,
          }
        : {}),
      ...(supervisorChanged
        ? {
            previousSupervisorId,
            newSupervisorId: nextSupervisorId,
            previousSupervisorName,
            newSupervisorName,
          }
        : {}),
      ...(academyChanged
        ? {
            previousAcademy: existing.academia_principal,
            newAcademy: toDbAcademySlug(nextPrimaryAcademy),
            newEnabled: nextEnabledAcademies.map(toDbAcademySlug),
          }
        : {}),
      ...(statusChangedTo
        ? { previousStatus: existing.estado, newStatus: statusChangedTo }
        : {}),
    },
  });

  // Best-effort sync to public.profiles
  const profileUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.nombres !== undefined || updates.apellidos !== undefined) {
    profileUpdates.full_name = `${String(updated.nombres ?? "")} ${String(updated.apellidos ?? "")}`.trim();
  }
  if (updates.equipo !== undefined) profileUpdates.team = String(updated.equipo ?? "");
  if (updates.rol !== undefined) profileUpdates.role = String(updated.rol).trim().toLowerCase();
  if (Object.keys(profileUpdates).length > 1 && existing.auth_user_id) {
    await db.from("profiles").update(profileUpdates).eq("id", existing.auth_user_id);
  }

  return Response.json(
    {
      user: {
        ...updated,
        academia_principal: fromDbAcademySlug(updated.academia_principal),
        academias_habilitadas: Array.isArray(updated.academias_habilitadas)
          ? Array.from(new Set<AcademySlug>(updated.academias_habilitadas.map(fromDbAcademySlug)))
          : [fromDbAcademySlug(updated.academia_principal)],
      },
      academyChanged,
      teamChanged,
      supervisorChanged,
      action,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
