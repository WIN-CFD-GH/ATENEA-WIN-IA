import "server-only";

import { CORPORATE_ACADEMY_BY_ID, normalizeAcademySlug } from "@/lib/domain/academies";
import { supabaseAdminConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { CertificationEvaluationResult, CertificationRuleRow } from "./types";

interface EvaluateCertificationInput {
  authUserId: string;
  academy: string;
  mode: "training" | "exam";
  overallScore: number | null;
  practiceSessionId: string;
  examAssignmentId?: string | null;
  fallbackAdvisorId?: string;
  fallbackTeam?: string | null;
}

function addDaysToIsoDate(baseDate: Date, days: number): string {
  const copy = new Date(baseDate.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy.toISOString().slice(0, 10);
}

export async function evaluateAndIssueCertification(
  input: EvaluateCertificationInput,
): Promise<CertificationEvaluationResult> {
  if (input.mode !== "exam" || input.overallScore === null || !Number.isFinite(input.overallScore)) {
    return {
      evaluated: false,
      status: "skipped",
      message: "La emisión automática solo aplica a evaluaciones oficiales con puntaje válido.",
    };
  }

  if (!supabaseAdminConfigured()) {
    return {
      evaluated: false,
      status: "skipped",
      message: "Cliente administrativo de Supabase no configurado para emisión automática.",
    };
  }

  const academySlug = normalizeAcademySlug(input.academy);
  if (!academySlug) {
    return {
      evaluated: false,
      status: "skipped",
      message: `Academia no reconocida para certificación: ${input.academy}.`,
    };
  }

  const db = createSupabaseAdminClient();
  const academyMeta = CORPORATE_ACADEMY_BY_ID[academySlug];
  const academyLabel = academyMeta?.label ?? academySlug.toUpperCase();

  // 1. Resolver usuario corporativo e identidad histórica activa del asesor
  const [{ data: userRow }, { data: identityRow }] = await Promise.all([
    db
      .from("users")
      .select("id, auth_user_id, correo, nombres, apellidos, equipo, team_id, academia_principal")
      .eq("auth_user_id", input.authUserId)
      .maybeSingle(),
    db
      .from("advisor_identities")
      .select("id, nombres, apellidos, tipo_documento, numero_documento, equipo, academia_principal")
      .eq("auth_user_id", input.authUserId)
      .eq("status", "active")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const fullNameSnapshot = identityRow
    ? `${identityRow.nombres} ${identityRow.apellidos}`.trim()
    : userRow
      ? `${userRow.nombres ?? ""} ${userRow.apellidos ?? ""}`.trim() || userRow.correo
      : null;

  const documentSnapshot = identityRow?.numero_documento
    ? `${identityRow.tipo_documento}: ${identityRow.numero_documento}`
    : null;

  const academySnapshot = identityRow?.academia_principal ?? userRow?.academia_principal ?? academySlug;
  const resolvedTeam = identityRow?.equipo ?? userRow?.equipo ?? input.fallbackTeam ?? null;
  const resolvedTeamId = userRow?.team_id ?? null;
  const resolvedAdvisorId = input.fallbackAdvisorId ?? userRow?.correo ?? input.authUserId;

  // 2. Consultar reglas de certificación de la academia
  const { data: rulesData, error: rulesError } = await db
    .from("certification_rules")
    .select("*")
    .eq("academy", academySlug)
    .order("created_at", { ascending: true });

  if (rulesError) {
    return {
      evaluated: false,
      status: "skipped",
      message: `No se pudieron consultar las reglas de certificación: ${rulesError.message}`,
    };
  }

  const rules = (rulesData ?? []) as CertificationRuleRow[];
  const approvedRules = rules.filter(
    (rule) => rule.is_approved && rule.min_score !== null && Number.isFinite(Number(rule.min_score)),
  );

  if (approvedRules.length === 0) {
    return {
      evaluated: false,
      status: "pending_config",
      message:
        "No existen reglas de certificación aprobadas con nota mínima oficial para esta academia. La certificación permanece pendiente de configuración.",
    };
  }

  // Seleccionar la primera regla aprobada aplicable
  const targetRule = approvedRules[0];
  if (!targetRule) {
    return {
      evaluated: false,
      status: "pending_config",
      message:
        "No existen reglas de certificación aprobadas con nota mínima oficial para esta academia. La certificación permanece pendiente de configuración.",
    };
  }
  const minScoreRequired = Number(targetRule.min_score);

  // 3. Verificar requisito de ruta completada si la regla lo exige
  if (targetRule.requires_completed_path && targetRule.learning_path_id) {
    const { data: pathAssignment } = await db
      .from("learning_path_assignments")
      .select("id, status, progress_percent")
      .eq("auth_user_id", input.authUserId)
      .eq("learning_path_id", targetRule.learning_path_id)
      .maybeSingle();

    const completed =
      pathAssignment &&
      (pathAssignment.status === "Completada" || Number(pathAssignment.progress_percent ?? 0) >= 100);

    if (!completed) {
      return {
        evaluated: false,
        status: "path_incomplete",
        ruleName: targetRule.name,
        message: `La regla "${targetRule.name}" requiere completar la ruta de aprendizaje asociada antes de emitir la certificación.`,
      };
    }
  }

  // 4. Prevenir certificaciones duplicadas para la misma identidad histórica + academia + nivel
  let duplicateQuery = db
    .from("certifications")
    .select("id, status")
    .eq("academy", academySlug)
    .eq("level", targetRule.level)
    .eq("status", "Aprobada");

  if (identityRow?.id) {
    duplicateQuery = duplicateQuery.eq("advisor_identity_id", identityRow.id);
  } else {
    duplicateQuery = duplicateQuery.eq("auth_user_id", input.authUserId);
  }

  const { data: existingApproved } = await duplicateQuery.limit(1).maybeSingle();
  if (existingApproved) {
    return {
      evaluated: true,
      status: "already_certified",
      certificationId: existingApproved.id,
      certificationStatus: "Aprobada",
      ruleName: targetRule.name,
      message: `El asesor ya cuenta con la certificación "${targetRule.name}" aprobada para esta identidad.`,
    };
  }

  // 5. Evaluar nota mínima oficial
  const passed = input.overallScore >= minScoreRequired;
  const now = new Date();
  const issuedDate = passed ? now.toISOString().slice(0, 10) : null;
  const expiresAt =
    passed && targetRule.validity_days ? addDaysToIsoDate(now, targetRule.validity_days) : null;
  const newStatus = passed ? "Aprobada" : "No aprobada";
  const certId = crypto.randomUUID();

  const { error: insertError } = await db.from("certifications").insert({
    id: certId,
    name: targetRule.name,
    academy: academySlug,
    academy_label: academyLabel,
    level: targetRule.level,
    advisor_id: resolvedAdvisorId,
    user_id: input.authUserId,
    auth_user_id: input.authUserId,
    advisor_identity_id: identityRow?.id ?? null,
    advisor_name: fullNameSnapshot ?? resolvedAdvisorId,
    advisor_full_name_snapshot: fullNameSnapshot,
    advisor_document_snapshot: documentSnapshot,
    advisor_academy_snapshot: academySnapshot,
    team: resolvedTeam,
    team_id: resolvedTeamId,
    status: newStatus,
    score: input.overallScore,
    min_score_required: minScoreRequired,
    practice_session_id: input.practiceSessionId,
    rule_id: targetRule.id,
    exam_assignment_id: input.examAssignmentId ?? null,
    learning_path_id: targetRule.learning_path_id,
    issued_date: issuedDate,
    expires_at: expiresAt,
  });

  if (insertError) {
    return {
      evaluated: false,
      status: "skipped",
      message: `Error al registrar certificación en Supabase: ${insertError.message}`,
    };
  }

  // 6. Registrar auditoría (no bloqueante)
  try {
    await db.from("admin_audit_logs").insert({
      actor_auth_user_id: input.authUserId,
      actor_email: userRow?.correo ?? null,
      target_auth_user_id: input.authUserId,
      target_email: userRow?.correo ?? null,
      action: passed ? "issue_certification" : "evaluate_certification",
      details: {
        certification_id: certId,
        rule_id: targetRule.id,
        rule_name: targetRule.name,
        academy: academySlug,
        level: targetRule.level,
        score: input.overallScore,
        min_score_required: minScoreRequired,
        status: newStatus,
        practice_session_id: input.practiceSessionId,
        advisor_identity_id: identityRow?.id ?? null,
        advisor_full_name_snapshot: fullNameSnapshot,
      },
    });
  } catch {
    // La falla de auditoría no revierte la evaluación
  }

  return {
    evaluated: true,
    status: passed ? "issued" : "not_approved",
    certificationId: certId,
    certificationStatus: newStatus,
    ruleName: targetRule.name,
    message: passed
      ? `Certificación "${targetRule.name}" emitida automáticamente (${input.overallScore}/${minScoreRequired}).`
      : `Evaluación registrada como No aprobada (${input.overallScore} < ${minScoreRequired} requerido).`,
  };
}
