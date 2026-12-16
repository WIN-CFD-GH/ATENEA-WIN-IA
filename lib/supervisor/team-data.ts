import "server-only";

import {
  fromDbAcademySlug,
  getDisplayUserName,
  normalizeRoleLabel,
  normalizeStatusLabel,
} from "@/lib/admin/users-types";
import type { RoleId } from "@/lib/auth/roles";
import type { AcademySlug } from "@/lib/domain/academies";
import type { Advisor, AdvisorTeam, WeeklyScore } from "@/lib/domain/advisors";
import { RUBRIC, type RubricCriterionId, type ScoreMap, weightedScore } from "@/lib/domain/rubric";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export type SupervisorPracticeSessionItem = {
  id: string;
  academy: AcademySlug;
  mode: string;
  personaId: string | null;
  scenarioId: string | null;
  dateLabel: string;
  durationSec: number;
  outcome: string;
  overallScore: number | null;
  createdAt: string;
};

export type SupervisorAdvisorRecord = Advisor & {
  authUserId: string;
  correo: string;
  teamId: string | null;
  teamName: string;
  primaryAcademy: AcademySlug;
  enabledAcademies: AcademySlug[];
  sessions: SupervisorPracticeSessionItem[];
  resolvedCount: number;
  avgDurationSec: number;
};

export type SupervisorTeamData = {
  authenticated: boolean;
  authorized: boolean;
  role: RoleId | null;
  scopeLabel: string;
  advisors: SupervisorAdvisorRecord[];
  totalPracticeSessions: number;
  teamRealAverage: number | null;
  teamPracticeAverage: number | null;
  weeklyTrend: WeeklyScore[];
  criterionPracticeAverages: { criterionId: RubricCriterionId; score: number }[];
};

type RawUserRow = {
  id: string;
  auth_user_id: string | null;
  nombres: string | null;
  apellidos: string | null;
  correo: string | null;
  cargo: string | null;
  team_id: string | null;
  equipo: string | null;
  rol: string | null;
  estado: string | null;
  academia_principal: string | null;
  academias_habilitadas: string[] | null;
  supervisor_auth_user_id: string | null;
  fecha_creacion: string | null;
};

type RawTeamRow = {
  id: string;
  name: string;
  active: boolean;
};

type RawPracticeSessionRow = {
  id: string;
  academy: string | null;
  mode: string | null;
  advisor_id: string | null;
  user_id: string | null;
  auth_user_id: string | null;
  team: string | null;
  persona_id: string | null;
  scenario_id: string | null;
  date_label: string | null;
  duration_sec: number | null;
  outcome: string | null;
  overall_score: number | string | null;
  evaluation: unknown;
  created_at: string | null;
};

const ALL_ACADEMIES: readonly AcademySlug[] = [
  "comercial",
  "atc",
  "fidelizaciones",
  "reclamos",
  "atencion-tecnologica",
];

function emptyScoreMap(): ScoreMap {
  return {
    opening: 0,
    discovery: 0,
    coverage: 0,
    offer: 0,
    objections: 0,
    closing: 0,
    empathy: 0,
  };
}

function toAdvisorTeam(name: string): AdvisorTeam {
  if (name === "Calling Inbound" || name === "Calling Outbound" || name === "Social y WhatsApp") {
    return name;
  }
  return "Calling Inbound";
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const second = parts[1];
  if (!first) return "AS";
  if (!second) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

export function formatAdvisorShortName(advisor: Pick<SupervisorAdvisorRecord, "name">): string {
  const parts = advisor.name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  const second = parts[1];
  if (!first) return "Sin registrar";
  if (!second) return first;
  return `${first} ${second}`;
}

function normalizeEnabledAcademies(
  role: RoleId,
  primaryRaw: string | null,
  enabledRaw: string[] | null,
): { primary: AcademySlug; enabled: AcademySlug[] } {
  const primary = fromDbAcademySlug(primaryRaw ?? "comercial");
  if (role === "administrador") {
    return { primary, enabled: [...ALL_ACADEMIES] };
  }
  const enabled = Array.isArray(enabledRaw)
    ? Array.from(new Set(enabledRaw.map((a) => fromDbAcademySlug(a))))
    : [];
  return {
    primary,
    enabled: enabled.length > 0 ? enabled : [primary],
  };
}

function parseEvaluationScores(evaluation: unknown): Partial<Record<RubricCriterionId, number>> {
  if (!Array.isArray(evaluation)) return {};
  const result: Partial<Record<RubricCriterionId, number>> = {};
  for (const item of evaluation) {
    if (typeof item !== "object" || item === null) continue;
    const record = item as Record<string, unknown>;
    const criterionId = record.criterionId;
    const score = typeof record.score === "number" ? record.score : Number(record.score);
    if (
      typeof criterionId === "string" &&
      criterionId in emptyScoreMap() &&
      Number.isFinite(score)
    ) {
      result[criterionId as RubricCriterionId] = Math.max(0, Math.min(100, Math.round(score)));
    }
  }
  return result;
}

function getIsoWeekLabel(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "S00";
  const temp = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `S${String(weekNo).padStart(2, "0")}`;
}

function computeTenureMonths(createdAt: string | null): number {
  if (!createdAt) return 0;
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return 0;
  const now = new Date();
  const months =
    (now.getUTCFullYear() - created.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - created.getUTCMonth());
  return Math.max(0, months);
}

function buildAdvisorRecord(
  userRow: RawUserRow,
  teamNameById: Map<string, string>,
  sessions: RawPracticeSessionRow[],
): SupervisorAdvisorRecord {
  const fullName = getDisplayUserName({
    nombres: userRow.nombres ?? "",
    apellidos: userRow.apellidos ?? "",
    correo: userRow.correo ?? "",
  });
  const displayName = fullName === "Sin registrar" && userRow.correo ? userRow.correo : fullName;
  const teamName =
    (userRow.team_id ? teamNameById.get(userRow.team_id) : undefined) ??
    (userRow.equipo?.trim() || "Sin equipo");

  const primaryAcademy = fromDbAcademySlug(userRow.academia_principal ?? "comercial");
  const enabledAcademies = Array.isArray(userRow.academias_habilitadas)
    ? Array.from(new Set(userRow.academias_habilitadas.map((a) => fromDbAcademySlug(a))))
    : [primaryAcademy];

  const criterionSums: Record<RubricCriterionId, { sum: number; count: number }> = {
    opening: { sum: 0, count: 0 },
    discovery: { sum: 0, count: 0 },
    coverage: { sum: 0, count: 0 },
    offer: { sum: 0, count: 0 },
    objections: { sum: 0, count: 0 },
    closing: { sum: 0, count: 0 },
    empathy: { sum: 0, count: 0 },
  };

  let overallSum = 0;
  let overallCount = 0;
  let resolvedCount = 0;
  let totalDuration = 0;

  const weeklyBuckets = new Map<string, { sum: number; count: number }>();
  const mappedSessions: SupervisorPracticeSessionItem[] = [];

  for (const session of sessions) {
    const scoreNum =
      session.overall_score === null || session.overall_score === undefined
        ? null
        : Number(session.overall_score);
    const validScore = scoreNum !== null && Number.isFinite(scoreNum) ? Math.round(scoreNum) : null;

    if (validScore !== null) {
      overallSum += validScore;
      overallCount += 1;
      if (session.created_at) {
        const week = getIsoWeekLabel(session.created_at);
        const bucket = weeklyBuckets.get(week) ?? { sum: 0, count: 0 };
        bucket.sum += validScore;
        bucket.count += 1;
        weeklyBuckets.set(week, bucket);
      }
    }

    const evalScores = parseEvaluationScores(session.evaluation);
    for (const criterion of RUBRIC) {
      const val = evalScores[criterion.id];
      if (val !== undefined) {
        criterionSums[criterion.id].sum += val;
        criterionSums[criterion.id].count += 1;
      }
    }

    const outcomeLower = (session.outcome ?? "").trim().toLowerCase();
    if (outcomeLower === "sale" || outcomeLower === "resolved" || outcomeLower === "closed") {
      resolvedCount += 1;
    }

    const duration = typeof session.duration_sec === "number" && session.duration_sec > 0 ? session.duration_sec : 0;
    totalDuration += duration;

    mappedSessions.push({
      id: session.id,
      academy: fromDbAcademySlug(session.academy ?? primaryAcademy),
      mode: session.mode ?? "training",
      personaId: session.persona_id ?? null,
      scenarioId: session.scenario_id ?? null,
      dateLabel:
        session.date_label?.trim() ||
        (session.created_at
          ? new Date(session.created_at).toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : ""),
      durationSec: duration,
      outcome: session.outcome ?? "unresolved",
      overallScore: validScore,
      createdAt: session.created_at ?? "",
    });
  }

  const avgOverall = overallCount > 0 ? Math.round(overallSum / overallCount) : 0;
  const practiceScores = emptyScoreMap();
  for (const criterion of RUBRIC) {
    const entry = criterionSums[criterion.id];
    practiceScores[criterion.id] = entry.count > 0 ? Math.round(entry.sum / entry.count) : avgOverall;
  }

  const trend: WeeklyScore[] = Array.from(weeklyBuckets.entries()).map(([week, bucket]) => ({
    week,
    real: 0,
    practice: Math.round(bucket.sum / bucket.count),
  }));

  const sessionCount = mappedSessions.length;

  return {
    id: userRow.id,
    authUserId: userRow.auth_user_id ?? "",
    name: displayName,
    initials: computeInitials(displayName),
    team: toAdvisorTeam(teamName),
    teamId: userRow.team_id,
    teamName,
    correo: userRow.correo ?? "",
    primaryAcademy,
    enabledAcademies,
    tenureMonths: computeTenureMonths(userRow.fecha_creacion),
    realScores: emptyScoreMap(),
    practiceScores,
    trend,
    callsAnalyzed: 0,
    conversion: sessionCount > 0 ? resolvedCount / sessionCount : 0,
    valuableSalesShare: 0,
    practiceSessions: sessionCount,
    talkListenRatio: 0,
    discoveryQuestions: 0,
    sessions: mappedSessions,
    resolvedCount,
    avgDurationSec: sessionCount > 0 ? Math.round(totalDuration / sessionCount) : 0,
  };
}

function emptyTeamData(authenticated: boolean, authorized: boolean, role: RoleId | null, scopeLabel: string): SupervisorTeamData {
  return {
    authenticated,
    authorized,
    role,
    scopeLabel,
    advisors: [],
    totalPracticeSessions: 0,
    teamRealAverage: null,
    teamPracticeAverage: null,
    weeklyTrend: [],
    criterionPracticeAverages: [],
  };
}

export async function loadSupervisorTeamData(): Promise<SupervisorTeamData> {
  if (!supabaseConfigured()) {
    return emptyTeamData(false, false, null, "Supabase no configurado");
  }

  try {
    const serverClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await serverClient.auth.getUser();

    if (!user) {
      return emptyTeamData(false, false, null, "Sesión no iniciada");
    }

    const db = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : (serverClient as unknown as ReturnType<typeof createSupabaseAdminClient>);

    const { data: actorRow } = await db
      .from("users")
      .select(
        "id, auth_user_id, rol, estado, team_id, equipo, academia_principal, academias_habilitadas",
      )
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!actorRow) {
      return emptyTeamData(true, false, null, "Perfil corporativo no encontrado");
    }

    const statusLabel = normalizeStatusLabel(actorRow.estado);
    const roleLabel = normalizeRoleLabel(actorRow.rol);
    const role: RoleId | null =
      roleLabel === "Administrador"
        ? "administrador"
        : roleLabel === "Supervisor"
          ? "supervisor"
          : roleLabel === "Asesor"
            ? "asesor"
            : null;

    if (statusLabel !== "Activo" || (role !== "administrador" && role !== "supervisor")) {
      return emptyTeamData(true, false, role, "Acceso restringido a supervisores y administradores");
    }

    const { enabled: actorAcademies } = normalizeEnabledAcademies(
      role,
      actorRow.academia_principal,
      actorRow.academias_habilitadas,
    );
    const actorAcademySet = new Set<AcademySlug>(actorAcademies);

    const [teamsRes, usersRes, sessionsRes] = await Promise.all([
      db.from("teams").select("id, name, active").order("name", { ascending: true }),
      db
        .from("users")
        .select(
          "id, auth_user_id, nombres, apellidos, correo, cargo, team_id, equipo, rol, estado, academia_principal, academias_habilitadas, supervisor_auth_user_id, fecha_creacion",
        )
        .order("nombres", { ascending: true }),
      db
        .from("practice_sessions")
        .select(
          "id, academy, mode, advisor_id, user_id, auth_user_id, team, persona_id, scenario_id, date_label, duration_sec, outcome, overall_score, evaluation, created_at",
        )
        .order("created_at", { ascending: false }),
    ]);

    const teamNameById = new Map<string, string>();
    for (const team of (teamsRes.data ?? []) as RawTeamRow[]) {
      teamNameById.set(team.id, team.name);
    }

    const allUsers = (usersRes.data ?? []) as RawUserRow[];
    const scopedAdvisorsRaw = allUsers.filter((row) => {
      if (normalizeStatusLabel(row.estado) !== "Activo") return false;
      if (normalizeRoleLabel(row.rol) !== "Asesor") return false;

      if (role === "administrador") return true;

      // Supervisor scoping: strict check on supervisor_auth_user_id, team_id, and enabled academy.
      const matchesSupervisor =
        row.supervisor_auth_user_id === user.id ||
        (!row.supervisor_auth_user_id &&
          actorRow.team_id !== null &&
          row.team_id === actorRow.team_id);

      if (!matchesSupervisor) return false;

      const rowPrimary = fromDbAcademySlug(row.academia_principal ?? "comercial");
      const rowEnabled = Array.isArray(row.academias_habilitadas)
        ? row.academias_habilitadas.map((a) => fromDbAcademySlug(a))
        : [rowPrimary];

      return rowEnabled.some((ac) => actorAcademySet.has(ac)) || actorAcademySet.has(rowPrimary);
    });

    const allSessions = (sessionsRes.data ?? []) as RawPracticeSessionRow[];

    const advisors: SupervisorAdvisorRecord[] = scopedAdvisorsRaw.map((advisorRow) => {
      const advisorSessions = allSessions.filter((session) => {
        const sessionAcademy = fromDbAcademySlug(session.academy ?? "comercial");
        if (role !== "administrador" && !actorAcademySet.has(sessionAcademy)) {
          return false;
        }
        return (
          (advisorRow.auth_user_id !== null &&
            (session.auth_user_id === advisorRow.auth_user_id ||
              session.user_id === advisorRow.auth_user_id ||
              session.advisor_id === advisorRow.auth_user_id)) ||
          session.advisor_id === advisorRow.id
        );
      });
      return buildAdvisorRecord(advisorRow, teamNameById, advisorSessions);
    });

    const totalPracticeSessions = advisors.reduce((sum, a) => sum + a.practiceSessions, 0);
    const advisorsWithPractice = advisors.filter((a) => a.practiceSessions > 0);
    const teamPracticeAverage =
      advisorsWithPractice.length > 0
        ? Math.round(
            advisorsWithPractice.reduce((sum, a) => sum + weightedScore(a.practiceScores), 0) /
              advisorsWithPractice.length,
          )
        : null;

    const advisorsWithRealCalls = advisors.filter((a) => a.callsAnalyzed > 0);
    const teamRealAverage =
      advisorsWithRealCalls.length > 0
        ? Math.round(
            advisorsWithRealCalls.reduce((sum, a) => sum + weightedScore(a.realScores), 0) /
              advisorsWithRealCalls.length,
          )
        : null;

    // Weekly trend aggregated across scoped advisors' practice sessions
    const weekMap = new Map<string, { sum: number; count: number }>();
    for (const advisor of advisors) {
      for (const point of advisor.trend) {
        if (point.practice !== null) {
          const entry = weekMap.get(point.week) ?? { sum: 0, count: 0 };
          entry.sum += point.practice;
          entry.count += 1;
          weekMap.set(point.week, entry);
        }
      }
    }
    const weeklyTrend: WeeklyScore[] = Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([week, bucket]) => ({
        week,
        real: 0,
        practice: Math.round(bucket.sum / bucket.count),
      }));

    const criterionPracticeAverages =
      advisorsWithPractice.length > 0
        ? RUBRIC.map((criterion) => ({
            criterionId: criterion.id,
            score: Math.round(
              advisorsWithPractice.reduce((sum, a) => sum + a.practiceScores[criterion.id], 0) /
                advisorsWithPractice.length,
            ),
          }))
        : [];

    const scopeLabel =
      role === "administrador"
        ? "Todos los equipos (Administrador)"
        : actorRow.team_id && teamNameById.get(actorRow.team_id)
          ? `Equipo: ${teamNameById.get(actorRow.team_id)}`
          : actorRow.equipo?.trim()
            ? `Equipo: ${actorRow.equipo.trim()}`
            : "Asesores asignados";

    return {
      authenticated: true,
      authorized: true,
      role,
      scopeLabel,
      advisors,
      totalPracticeSessions,
      teamRealAverage,
      teamPracticeAverage,
      weeklyTrend,
      criterionPracticeAverages,
    };
  } catch {
    return emptyTeamData(false, false, null, "Error al cargar datos del equipo");
  }
}

export async function loadSupervisorAdvisorById(
  advisorId: string,
): Promise<{ authorized: boolean; advisor: SupervisorAdvisorRecord | null }> {
  const data = await loadSupervisorTeamData();
  if (!data.authorized) {
    return { authorized: false, advisor: null };
  }
  const advisor =
    data.advisors.find((item) => item.id === advisorId || item.authUserId === advisorId) ?? null;
  return { authorized: true, advisor };
}
