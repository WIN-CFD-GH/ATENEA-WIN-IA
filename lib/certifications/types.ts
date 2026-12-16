import type { AcademySlug } from "@/lib/domain/academies";

export type CertificationStatusExtended =
  | "Pendiente"
  | "En curso"
  | "Aprobada"
  | "No aprobada"
  | "Vencida"
  | "Anulada";

export interface CertificationRuleRow {
  id: string;
  name: string;
  academy: AcademySlug;
  level: string;
  learning_path_id: string | null;
  min_score: number | null;
  requires_exam: boolean;
  requires_completed_path: boolean;
  validity_days: number | null;
  is_approved: boolean;
  approved_by: string | null;
  approved_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CertificationRecordView {
  id: string;
  name: string;
  academy: string;
  academy_label: string;
  level: string;
  advisor_id: string;
  auth_user_id: string | null;
  advisor_identity_id: string | null;
  advisor_name: string | null;
  advisor_full_name_snapshot: string | null;
  advisor_document_snapshot: string | null;
  advisor_academy_snapshot: string | null;
  team: string | null;
  team_id: string | null;
  status: CertificationStatusExtended;
  score: number | null;
  min_score_required: number | null;
  practice_session_id: string | null;
  rule_id: string | null;
  exam_assignment_id: string | null;
  learning_path_id: string | null;
  issued_date: string | null;
  expires_at: string | null;
  revoked_at: string | null;
  revoked_by: string | null;
  revoked_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CertificationAuditRow {
  id: string;
  actor_auth_user_id: string | null;
  actor_email: string | null;
  target_auth_user_id: string | null;
  target_email: string | null;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface CertificationEvaluationResult {
  evaluated: boolean;
  status:
    | "issued"
    | "not_approved"
    | "already_certified"
    | "pending_config"
    | "path_incomplete"
    | "skipped";
  certificationId?: string;
  certificationStatus?: CertificationStatusExtended;
  ruleName?: string;
  message: string;
}
