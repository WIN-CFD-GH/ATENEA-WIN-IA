import type { AcademySlug } from "@/lib/domain/academies";

export type CorporateRoleLabel = "Administrador" | "Supervisor" | "Asesor";
export type CorporateStatusLabel = "Activo" | "Inactivo";
export type DocumentTypeLabel = "DNI" | "CE" | "PTP";

export type AdminUserPracticeStats = {
  totalSessions: number;
  trainingCount: number;
  examCount: number;
  resolvedCount: number;
  avgScore: number | null;
  totalDurationSec: number;
  lastPracticeAt: string | null;
};

export type AdminTeamOption = {
  id: string;
  name: string;
  active: boolean;
};

export type AdminSupervisorOption = {
  id: string;
  auth_user_id: string;
  name: string;
  correo: string;
  team_id: string | null;
  equipo: string;
};

export type AdminUserRow = {
  id: string;
  auth_user_id: string;
  nombres: string;
  apellidos: string;
  tipo_documento: string;
  numero_documento: string | null;
  correo: string;
  cargo: string;
  team_id: string | null;
  equipo: string;
  rol: string;
  estado: string;
  primer_ingreso_completado: boolean;
  fecha_creacion: string;
  fecha_actualizacion: string;
  academia_principal: AcademySlug;
  academias_habilitadas: AcademySlug[];
  supervisor_auth_user_id: string | null;
  supervisor_name: string | null;
  supervisor_email: string | null;
  lastSignInAt: string | null;
  practiceStats: AdminUserPracticeStats;
  pendingExamsCount: number;
  certificationsCount: number;
  archivedIdentitiesCount: number;
};

export type AdminUsersSummary = {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  advisorUsers: number;
  adminUsers: number;
  supervisorUsers: number;
  completedOnboarding: number;
  pendingOnboarding: number;
  totalSessions: number;
  usersWithSessions: number;
  totalArchivedIdentities: number;
};

export type PracticeTranscriptTurn = {
  at?: number;
  speaker?: string;
  text?: string;
};

export type PracticeEvaluationItem = {
  criterionId?: string;
  label?: string;
  score?: number;
  weight?: number;
  evidence?: string;
  suggestion?: string;
};

export type PracticeImprovementItem = {
  instead?: string;
  tryThis?: string;
};

export type AdminPracticeSessionRow = {
  id: string;
  academy: string;
  mode: string;
  advisor_id: string;
  user_id: string | null;
  auth_user_id: string | null;
  team: string | null;
  persona_id: string | null;
  scenario_id: string | null;
  date_label: string;
  duration_sec: number;
  outcome: string;
  overall_score: number | null;
  transcripts: PracticeTranscriptTurn[];
  evaluation: PracticeEvaluationItem[];
  improvements: Array<PracticeImprovementItem | string>;
  coaching_summary: Record<string, unknown>;
  created_at: string;
  advisor_identity_id: string | null;
  advisor_full_name_snapshot: string | null;
  advisor_document_snapshot: string | null;
  advisor_academy_snapshot: string | null;
};

export type AdminAcademyHistoryRow = {
  id: string;
  user_id: string;
  previous_academy: string | null;
  new_academy: string;
  previous_enabled: string[] | null;
  new_enabled: string[];
  changed_by: string | null;
  changed_by_email: string | null;
  reason: string | null;
  created_at: string;
};

export type AdminExamAssignmentRow = {
  id: string;
  auth_user_id: string;
  correo: string;
  academy: string;
  title: string;
  scenario_id: string | null;
  persona_id: string | null;
  status: string;
  due_at: string | null;
  scheduled_at: string | null;
  hostility_level: number;
  notes: string | null;
  created_at: string;
  advisor_identity_id: string | null;
  advisor_full_name_snapshot: string | null;
  advisor_document_snapshot: string | null;
};

export type AdminCertificationRow = {
  id: string;
  name: string;
  academy: string;
  academy_label: string;
  level: string;
  status: string;
  score: number | null;
  practice_session_id: string | null;
  issued_date: string | null;
  expires_at: string | null;
  created_at: string;
  advisor_identity_id: string | null;
  advisor_full_name_snapshot: string | null;
  advisor_document_snapshot: string | null;
};

export type AdvisorIdentityRow = {
  id: string;
  auth_user_id: string;
  generic_user_id: string | null;
  correo_generico: string;
  nombres: string;
  apellidos: string;
  tipo_documento: string;
  numero_documento: string | null;
  cargo: string;
  equipo: string;
  academia_principal: string;
  started_at: string;
  archived_at: string | null;
  archived_by: string | null;
  archived_by_email: string | null;
  status: "active" | "archived";
  created_at: string;
  sessionsCount: number;
  avgScore: number | null;
};

export type AdminAuditLogRow = {
  id: string;
  admin_auth_user_id: string | null;
  admin_email: string | null;
  target_user_id: string | null;
  target_auth_user_id: string | null;
  target_email: string | null;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
};

export type AdminUserDetailPayload = {
  user: Omit<
    AdminUserRow,
    | "practiceStats"
    | "pendingExamsCount"
    | "certificationsCount"
    | "archivedIdentitiesCount"
    | "lastSignInAt"
  >;
  sessions: AdminPracticeSessionRow[];
  academyHistory: AdminAcademyHistoryRow[];
  examAssignments: AdminExamAssignmentRow[];
  certifications: AdminCertificationRow[];
  advisorIdentities: AdvisorIdentityRow[];
  auditLogs: AdminAuditLogRow[];
};

export const VALID_ACADEMY_SLUGS: readonly AcademySlug[] = [
  "comercial",
  "atc",
  "fidelizaciones",
  "reclamos",
  "atencion-tecnologica",
];

/** Normalizes DB academy slug (`at` <-> `atencion-tecnologica`) for UI display. */
export function fromDbAcademySlug(value: unknown): AcademySlug {
  if (value === "comercial") return "comercial";
  if (value === "atc") return "atc";
  if (value === "fidelizaciones") return "fidelizaciones";
  if (value === "reclamos") return "reclamos";
  if (value === "at" || value === "atencion-tecnologica") return "atencion-tecnologica";
  return "atc";
}

/** Converts UI academy slug to DB constraint slug (`atencion-tecnologica` -> `at`). */
export function toDbAcademySlug(value: AcademySlug): string {
  return value === "atencion-tecnologica" ? "at" : value;
}

export const OUTCOME_LABEL_MAP: Record<string, string> = {
  resolved: "Resuelto",
  unresolved: "No resuelto",
  transferred: "Transferido",
  closed: "Cerrado / Venta",
  abandoned: "Abandonado",
  escalated: "Escalado",
  callback: "Rellamada",
};

export const AUDIT_ACTION_LABEL_MAP: Record<string, string> = {
  edit_user: "Edición de perfil",
  change_academy: "Cambio de academia",
  change_team: "Cambio de equipo",
  change_supervisor: "Cambio de supervisor",
  change_team_and_supervisor: "Cambio de equipo y supervisor",
  reset_profile: "Reinicio de perfil genérico",
  activate_user: "Activación de usuario",
  deactivate_user: "Desactivación de usuario",
};

export const CRITERION_LABEL_MAP: Record<string, string> = {
  greeting: "Saludo y presentación",
  active_listening: "Escucha activa",
  empathy: "Empatía y tono",
  validation: "Validación de datos",
  diagnosis: "Indagación y diagnóstico",
  protocol: "Protocolo y precisión",
  solution: "Solución efectiva",
  resolution: "Resolución",
  retention: "Manejo de objeciones / retención",
  closing: "Cierre y encuesta",
  value_prop: "Propuesta de valor",
  discovery: "Descubrimiento",
  objection_handling: "Manejo de objeciones",
  cross_sell: "Venta cruzada / upgrade",
  call_control: "Control de llamada",
  compliance: "Cumplimiento y ética",
};

export function formatDurationSeconds(sec: number): string {
  const safe = Math.max(0, Math.round(sec || 0));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export function getDisplayUserName(
  user: Pick<AdminUserRow, "nombres" | "apellidos" | "correo">,
): string {
  const full = `${user.nombres ?? ""} ${user.apellidos ?? ""}`.trim();
  return full.length > 0 ? full : "Sin registrar";
}

export function normalizeRoleLabel(value: unknown): CorporateRoleLabel | null {
  if (typeof value !== "string") return null;
  const lower = value.trim().toLowerCase();
  if (lower === "administrador") return "Administrador";
  if (lower === "supervisor") return "Supervisor";
  if (lower === "asesor") return "Asesor";
  return null;
}

export function normalizeStatusLabel(value: unknown): CorporateStatusLabel | null {
  if (typeof value !== "string") return null;
  const lower = value.trim().toLowerCase();
  if (lower === "activo") return "Activo";
  if (lower === "inactivo") return "Inactivo";
  return null;
}

export function normalizeDocumentType(value: unknown): DocumentTypeLabel | null {
  if (typeof value !== "string") return null;
  const upper = value.trim().toUpperCase();
  if (upper === "DNI") return "DNI";
  if (upper === "CE") return "CE";
  if (upper === "PTP") return "PTP";
  return null;
}
