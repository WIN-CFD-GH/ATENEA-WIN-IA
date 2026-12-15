import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import {
  fromDbAcademySlug,
  getDisplayUserName,
  type AdminSupervisorOption,
  type AdminTeamOption,
  type AdminUserPracticeStats,
  type AdminUserRow,
  type AdminUsersSummary,
} from "@/lib/admin/users-types";
import type { AcademySlug } from "@/lib/domain/academies";

export const dynamic = "force-dynamic";

type RawPracticeSessionStat = {
  user_id: string | null;
  auth_user_id: string | null;
  mode: string | null;
  outcome: string | null;
  overall_score: number | string | null;
  duration_sec: number | null;
  created_at: string | null;
};

type RawExamCountRow = {
  auth_user_id: string | null;
  status: string | null;
};

type RawCertCountRow = {
  auth_user_id: string | null;
  user_id: string | null;
};

type RawIdentityCountRow = {
  auth_user_id: string | null;
  status: string | null;
};

export async function GET(request: Request): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { db } = access;

  const [
    usersResult,
    teamsResult,
    sessionsResult,
    examsResult,
    certsResult,
    identitiesResult,
    authUsersRes,
  ] = await Promise.all([
    db
      .from("users")
      .select(
        "id, auth_user_id, nombres, apellidos, tipo_documento, numero_documento, correo, cargo, team_id, equipo, rol, estado, primer_ingreso_completado, fecha_creacion, fecha_actualizacion, academia_principal, academias_habilitadas, supervisor_auth_user_id",
      )
      .order("correo", { ascending: true }),
    db
      .from("teams")
      .select("id, name, active")
      .order("name", { ascending: true }),
    db
      .from("practice_sessions")
      .select("user_id, auth_user_id, mode, outcome, overall_score, duration_sec, created_at")
      .order("created_at", { ascending: false }),
    db.from("exam_assignments").select("auth_user_id, status").eq("status", "pending"),
    db.from("certifications").select("auth_user_id, user_id"),
    db.from("advisor_identities").select("auth_user_id, status"),
    db.auth.admin.listUsers({ perPage: 200 }).catch(() => null),
  ]);

  if (usersResult.error) {
    return Response.json(
      { error: `Error al consultar usuarios: ${usersResult.error.message}` },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  // Map real Supabase Auth last_sign_in_at
  const lastSignInByAuthId = new Map<string, string | null>();
  if (authUsersRes && "data" in authUsersRes && authUsersRes.data?.users) {
    for (const authUser of authUsersRes.data.users) {
      lastSignInByAuthId.set(authUser.id, authUser.last_sign_in_at ?? null);
    }
  }

  const statsByAuthId = new Map<
    string,
    AdminUserPracticeStats & { scoreSum: number; scoreCount: number }
  >();

  for (const session of (sessionsResult.data ?? []) as RawPracticeSessionStat[]) {
    const ownerAuthId = session.auth_user_id ?? session.user_id;
    if (!ownerAuthId) continue;

    let acc = statsByAuthId.get(ownerAuthId);
    if (!acc) {
      acc = {
        totalSessions: 0,
        trainingCount: 0,
        examCount: 0,
        resolvedCount: 0,
        avgScore: null,
        totalDurationSec: 0,
        lastPracticeAt: null,
        scoreSum: 0,
        scoreCount: 0,
      };
      statsByAuthId.set(ownerAuthId, acc);
    }

    acc.totalSessions += 1;
    if (session.mode === "exam") acc.examCount += 1;
    else acc.trainingCount += 1;
    if (session.outcome === "resolved" || session.outcome === "closed") {
      acc.resolvedCount += 1;
    }
    if (typeof session.duration_sec === "number" && Number.isFinite(session.duration_sec)) {
      acc.totalDurationSec += Math.max(0, Math.round(session.duration_sec));
    }
    const numericScore =
      typeof session.overall_score === "number"
        ? session.overall_score
        : typeof session.overall_score === "string"
          ? Number(session.overall_score)
          : NaN;
    if (Number.isFinite(numericScore)) {
      acc.scoreSum += numericScore;
      acc.scoreCount += 1;
    }
    if (session.created_at && (!acc.lastPracticeAt || session.created_at > acc.lastPracticeAt)) {
      acc.lastPracticeAt = session.created_at;
    }
  }

  const pendingExamsByAuthId = new Map<string, number>();
  for (const exam of (examsResult.data ?? []) as RawExamCountRow[]) {
    if (!exam.auth_user_id) continue;
    pendingExamsByAuthId.set(
      exam.auth_user_id,
      (pendingExamsByAuthId.get(exam.auth_user_id) ?? 0) + 1,
    );
  }

  const certsByAuthId = new Map<string, number>();
  for (const cert of (certsResult.data ?? []) as RawCertCountRow[]) {
    const owner = cert.auth_user_id ?? cert.user_id;
    if (!owner) continue;
    certsByAuthId.set(owner, (certsByAuthId.get(owner) ?? 0) + 1);
  }

  const archivedIdentitiesByAuthId = new Map<string, number>();
  let totalArchivedIdentities = 0;
  for (const ident of (identitiesResult.data ?? []) as RawIdentityCountRow[]) {
    if (!ident.auth_user_id || ident.status !== "archived") continue;
    totalArchivedIdentities += 1;
    archivedIdentitiesByAuthId.set(
      ident.auth_user_id,
      (archivedIdentitiesByAuthId.get(ident.auth_user_id) ?? 0) + 1,
    );
  }

  const teams: AdminTeamOption[] = (teamsResult.data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ""),
    active: Boolean(row.active),
  }));
  const teamNameById = new Map<string, string>(teams.map((t) => [t.id, t.name]));

  // Lookup map of all users by auth_user_id to resolve existing supervisor labels
  const userLookupByAuthId = new Map<
    string,
    { id: string; auth_user_id: string; name: string; correo: string; rol: string; estado: string; team_id: string | null; equipo: string }
  >();
  for (const row of usersResult.data ?? []) {
    if (typeof row.auth_user_id !== "string" || !row.auth_user_id) continue;
    const displayName = getDisplayUserName({
      nombres: String(row.nombres ?? ""),
      apellidos: String(row.apellidos ?? ""),
      correo: String(row.correo ?? ""),
    });
    userLookupByAuthId.set(row.auth_user_id, {
      id: String(row.id),
      auth_user_id: row.auth_user_id,
      name: displayName !== "Sin registrar" ? displayName : String(row.correo ?? ""),
      correo: String(row.correo ?? ""),
      rol: String(row.rol ?? "Asesor"),
      estado: String(row.estado ?? "Activo"),
      team_id: typeof row.team_id === "string" ? row.team_id : null,
      equipo:
        typeof row.team_id === "string" && teamNameById.has(row.team_id)
          ? (teamNameById.get(row.team_id) ?? String(row.equipo ?? ""))
          : String(row.equipo ?? ""),
    });
  }

  // RFC-0054: Supervisors catalog contains ONLY active users with role Supervisor
  const supervisors: AdminSupervisorOption[] = Array.from(userLookupByAuthId.values())
    .filter(
      (u) =>
        u.rol.trim().toLowerCase() === "supervisor" &&
        u.estado.trim().toLowerCase() === "activo",
    )
    .map((u) => ({
      id: u.id,
      auth_user_id: u.auth_user_id,
      name: u.name,
      correo: u.correo,
      team_id: u.team_id,
      equipo: u.equipo,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const users: AdminUserRow[] = (usersResult.data ?? []).map((row) => {
    const stat = statsByAuthId.get(row.auth_user_id);
    const primaryAcademy: AcademySlug = fromDbAcademySlug(row.academia_principal);
    const enabledRaw = Array.isArray(row.academias_habilitadas)
      ? Array.from(new Set<AcademySlug>(row.academias_habilitadas.map(fromDbAcademySlug)))
      : [];
    const enabledAcademies: AcademySlug[] =
      enabledRaw.length > 0 ? enabledRaw : [primaryAcademy];
    const teamId = typeof row.team_id === "string" ? row.team_id : null;
    const resolvedTeamName =
      teamId && teamNameById.has(teamId)
        ? (teamNameById.get(teamId) ?? String(row.equipo ?? ""))
        : String(row.equipo ?? "");
    const supervisorAuthId =
      typeof row.supervisor_auth_user_id === "string"
        ? row.supervisor_auth_user_id
        : null;
    const supervisorRecord = supervisorAuthId
      ? userLookupByAuthId.get(supervisorAuthId) ?? null
      : null;

    const practiceStats: AdminUserPracticeStats = stat
      ? {
          totalSessions: stat.totalSessions,
          trainingCount: stat.trainingCount,
          examCount: stat.examCount,
          resolvedCount: stat.resolvedCount,
          avgScore:
            stat.scoreCount > 0
              ? Number((stat.scoreSum / stat.scoreCount).toFixed(1))
              : null,
          totalDurationSec: stat.totalDurationSec,
          lastPracticeAt: stat.lastPracticeAt,
        }
      : {
          totalSessions: 0,
          trainingCount: 0,
          examCount: 0,
          resolvedCount: 0,
          avgScore: null,
          totalDurationSec: 0,
          lastPracticeAt: null,
        };

    return {
      id: String(row.id),
      auth_user_id: String(row.auth_user_id),
      nombres: String(row.nombres ?? ""),
      apellidos: String(row.apellidos ?? ""),
      tipo_documento: String(row.tipo_documento ?? "DNI"),
      numero_documento:
        typeof row.numero_documento === "string" ? row.numero_documento : null,
      correo: String(row.correo ?? ""),
      cargo: String(row.cargo ?? ""),
      team_id: teamId,
      equipo: resolvedTeamName,
      rol: String(row.rol ?? "Asesor"),
      estado: String(row.estado ?? "Activo"),
      primer_ingreso_completado: Boolean(row.primer_ingreso_completado),
      fecha_creacion: String(row.fecha_creacion ?? ""),
      fecha_actualizacion: String(row.fecha_actualizacion ?? ""),
      academia_principal: primaryAcademy,
      academias_habilitadas: enabledAcademies,
      supervisor_auth_user_id: supervisorAuthId,
      supervisor_name: supervisorRecord?.name ?? null,
      supervisor_email: supervisorRecord?.correo ?? null,
      lastSignInAt: lastSignInByAuthId.get(row.auth_user_id) ?? null,
      practiceStats,
      pendingExamsCount: pendingExamsByAuthId.get(row.auth_user_id) ?? 0,
      certificationsCount: certsByAuthId.get(row.auth_user_id) ?? 0,
      archivedIdentitiesCount: archivedIdentitiesByAuthId.get(row.auth_user_id) ?? 0,
    };
  });

  const summary: AdminUsersSummary = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.estado.trim().toLowerCase() === "activo").length,
    inactiveUsers: users.filter((u) => u.estado.trim().toLowerCase() !== "activo").length,
    advisorUsers: users.filter((u) => u.rol.trim().toLowerCase() === "asesor").length,
    adminUsers: users.filter((u) => u.rol.trim().toLowerCase() === "administrador").length,
    supervisorUsers: users.filter((u) => u.rol.trim().toLowerCase() === "supervisor").length,
    completedOnboarding: users.filter((u) => u.primer_ingreso_completado).length,
    pendingOnboarding: users.filter((u) => !u.primer_ingreso_completado).length,
    totalSessions: users.reduce((sum, u) => sum + u.practiceStats.totalSessions, 0),
    usersWithSessions: users.filter((u) => u.practiceStats.totalSessions > 0).length,
    totalArchivedIdentities,
  };

  return Response.json(
    { users, summary, teams, supervisors, source: "supabase" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
