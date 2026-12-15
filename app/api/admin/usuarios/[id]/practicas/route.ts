import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import {
  fromDbAcademySlug,
  type AdminPracticeSessionRow,
  type AdvisorIdentityRow,
} from "@/lib/admin/users-types";
import type { AcademySlug } from "@/lib/domain/academies";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

function normalizeSession(row: Record<string, unknown>): AdminPracticeSessionRow {
  const rawScore = row.overall_score;
  const overallScore =
    typeof rawScore === "number"
      ? rawScore
      : typeof rawScore === "string" && rawScore.trim() !== ""
        ? Number(rawScore)
        : null;

  return {
    id: String(row.id ?? ""),
    academy: String(row.academy ?? "atc"),
    mode: String(row.mode ?? "training"),
    advisor_id: String(row.advisor_id ?? ""),
    user_id: typeof row.user_id === "string" ? row.user_id : null,
    auth_user_id: typeof row.auth_user_id === "string" ? row.auth_user_id : null,
    team: typeof row.team === "string" ? row.team : null,
    persona_id: typeof row.persona_id === "string" ? row.persona_id : null,
    scenario_id: typeof row.scenario_id === "string" ? row.scenario_id : null,
    date_label: String(row.date_label ?? ""),
    duration_sec:
      typeof row.duration_sec === "number" && Number.isFinite(row.duration_sec)
        ? Math.max(0, Math.round(row.duration_sec))
        : 0,
    outcome: String(row.outcome ?? "unresolved"),
    overall_score: overallScore !== null && Number.isFinite(overallScore) ? overallScore : null,
    transcripts: Array.isArray(row.transcripts) ? row.transcripts : [],
    evaluation: Array.isArray(row.evaluation) ? row.evaluation : [],
    improvements: Array.isArray(row.improvements) ? row.improvements : [],
    coaching_summary:
      typeof row.coaching_summary === "object" &&
      row.coaching_summary !== null &&
      !Array.isArray(row.coaching_summary)
        ? (row.coaching_summary as Record<string, unknown>)
        : {},
    created_at: String(row.created_at ?? ""),
    advisor_identity_id:
      typeof row.advisor_identity_id === "string" ? row.advisor_identity_id : null,
    advisor_full_name_snapshot:
      typeof row.advisor_full_name_snapshot === "string"
        ? row.advisor_full_name_snapshot
        : null,
    advisor_document_snapshot:
      typeof row.advisor_document_snapshot === "string"
        ? row.advisor_document_snapshot
        : null,
    advisor_academy_snapshot:
      typeof row.advisor_academy_snapshot === "string"
        ? row.advisor_academy_snapshot
        : null,
  };
}

export async function GET(request: Request, context: RouteContext): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { id } = await context.params;
  if (!id || id.trim().length === 0) {
    return Response.json({ error: "ID de usuario inválido." }, { status: 400 });
  }

  const { db } = access;

  const { data: user, error: userError } = await db
    .from("users")
    .select(
      "id, auth_user_id, nombres, apellidos, tipo_documento, numero_documento, correo, cargo, equipo, rol, estado, primer_ingreso_completado, fecha_creacion, fecha_actualizacion, academia_principal, academias_habilitadas, supervisor_auth_user_id",
    )
    .eq("id", id)
    .maybeSingle();

  if (userError) {
    return Response.json({ error: userError.message }, { status: 500 });
  }
  if (!user) {
    return Response.json({ error: "Usuario no encontrado." }, { status: 404 });
  }

  const [sessionsRes, historyRes, examsRes, certsRes, identitiesRes, auditRes] =
    await Promise.all([
      db
        .from("practice_sessions")
        .select("*")
        .or(`user_id.eq.${user.auth_user_id},auth_user_id.eq.${user.auth_user_id}`)
        .order("created_at", { ascending: false }),
      db
        .from("user_academy_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
      db
        .from("exam_assignments")
        .select("*")
        .eq("auth_user_id", user.auth_user_id)
        .order("created_at", { ascending: false })
        .limit(50),
      db
        .from("certifications")
        .select("*")
        .or(`user_id.eq.${user.auth_user_id},auth_user_id.eq.${user.auth_user_id}`)
        .order("created_at", { ascending: false })
        .limit(50),
      db
        .from("advisor_identities")
        .select("*")
        .eq("auth_user_id", user.auth_user_id)
        .order("created_at", { ascending: false })
        .limit(50),
      db
        .from("admin_audit_logs")
        .select("*")
        .eq("target_user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  if (sessionsRes.error) {
    return Response.json({ error: sessionsRes.error.message }, { status: 500 });
  }

  const sessions = (sessionsRes.data ?? []).map((row) =>
    normalizeSession(row as Record<string, unknown>),
  );

  // Aggregate session count and avg score per historical advisor identity
  const sessionStatsByIdentity = new Map<
    string,
    { count: number; scoreSum: number; scoreCount: number }
  >();
  for (const s of sessions) {
    if (!s.advisor_identity_id) continue;
    const acc = sessionStatsByIdentity.get(s.advisor_identity_id) ?? {
      count: 0,
      scoreSum: 0,
      scoreCount: 0,
    };
    acc.count += 1;
    if (s.overall_score !== null) {
      acc.scoreSum += s.overall_score;
      acc.scoreCount += 1;
    }
    sessionStatsByIdentity.set(s.advisor_identity_id, acc);
  }

  const advisorIdentities: AdvisorIdentityRow[] = (identitiesRes.data ?? []).map((ident) => {
    const stat = sessionStatsByIdentity.get(String(ident.id));
    return {
      id: String(ident.id),
      auth_user_id: String(ident.auth_user_id),
      generic_user_id: typeof ident.generic_user_id === "string" ? ident.generic_user_id : null,
      correo_generico: String(ident.correo_generico ?? user.correo),
      nombres: String(ident.nombres ?? ""),
      apellidos: String(ident.apellidos ?? ""),
      tipo_documento: String(ident.tipo_documento ?? "DNI"),
      numero_documento: typeof ident.numero_documento === "string" ? ident.numero_documento : null,
      cargo: String(ident.cargo ?? ""),
      equipo: String(ident.equipo ?? ""),
      academia_principal: String(ident.academia_principal ?? "atc"),
      started_at: String(ident.started_at ?? ident.created_at ?? ""),
      archived_at: typeof ident.archived_at === "string" ? ident.archived_at : null,
      archived_by: typeof ident.archived_by === "string" ? ident.archived_by : null,
      archived_by_email:
        typeof ident.archived_by_email === "string" ? ident.archived_by_email : null,
      status: ident.status === "archived" ? "archived" : "active",
      created_at: String(ident.created_at ?? ""),
      sessionsCount: stat?.count ?? 0,
      avgScore:
        stat && stat.scoreCount > 0
          ? Number((stat.scoreSum / stat.scoreCount).toFixed(1))
          : null,
    };
  });

  const normalizedUser = {
    ...user,
    academia_principal: fromDbAcademySlug(user.academia_principal),
    academias_habilitadas: Array.isArray(user.academias_habilitadas)
      ? Array.from(new Set<AcademySlug>(user.academias_habilitadas.map(fromDbAcademySlug)))
      : [fromDbAcademySlug(user.academia_principal)],
  };

  return Response.json(
    {
      user: normalizedUser,
      sessions,
      academyHistory: historyRes.data ?? [],
      examAssignments: examsRes.data ?? [],
      certifications: certsRes.data ?? [],
      advisorIdentities,
      auditLogs: auditRes.data ?? [],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
