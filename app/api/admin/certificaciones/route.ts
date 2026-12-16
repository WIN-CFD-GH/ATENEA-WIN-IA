import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import { normalizeAcademySlug } from "@/lib/domain/academies";
import { supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CertificationAuditRow,
  CertificationRecordView,
  CertificationRuleRow,
} from "@/lib/certifications/types";

export const dynamic = "force-dynamic";

async function requireStrictAdminSession(request: Request) {
  if (supabaseConfigured()) {
    const serverClient = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await serverClient.auth.getUser();
    if (error || !user) {
      return {
        ok: false as const,
        response: Response.json(
          { error: "No autenticado." },
          { status: 401, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
  }
  return requireAdminDatabaseAccess(request);
}

export async function GET(request: Request): Promise<Response> {
  const auth = await requireStrictAdminSession(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const academyFilter = normalizeAcademySlug(searchParams.get("academy"));
  const statusFilter = searchParams.get("status");

  let certsQuery = auth.db
    .from("certifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (academyFilter) {
    certsQuery = certsQuery.eq("academy", academyFilter);
  }
  if (statusFilter && statusFilter !== "all") {
    certsQuery = certsQuery.eq("status", statusFilter);
  }

  let rulesQuery = auth.db
    .from("certification_rules")
    .select("*")
    .order("academy", { ascending: true })
    .order("level", { ascending: true });

  if (academyFilter) {
    rulesQuery = rulesQuery.eq("academy", academyFilter);
  }

  const auditQuery = auth.db
    .from("admin_audit_logs")
    .select("id, actor_auth_user_id, actor_email, target_auth_user_id, target_email, action, details, created_at")
    .in("action", [
      "issue_certification",
      "evaluate_certification",
      "update_certification_rule",
      "revoke_certification",
    ])
    .order("created_at", { ascending: false })
    .limit(50);

  const [certsRes, rulesRes, auditRes] = await Promise.all([certsQuery, rulesQuery, auditQuery]);

  if (certsRes.error || rulesRes.error) {
    return Response.json(
      { error: certsRes.error?.message ?? rulesRes.error?.message ?? "Error consultando certificaciones." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  const certifications = (certsRes.data ?? []) as CertificationRecordView[];
  const rules = (rulesRes.data ?? []) as CertificationRuleRow[];
  const auditLogs = (auditRes.data ?? []) as CertificationAuditRow[];

  const summary = {
    total: certifications.length,
    approved: certifications.filter((c) => c.status === "Aprobada").length,
    pending: certifications.filter((c) => c.status === "Pendiente" || c.status === "En curso").length,
    notApproved: certifications.filter((c) => c.status === "No aprobada").length,
    revoked: certifications.filter((c) => c.status === "Anulada").length,
    approvedRules: rules.filter((r) => r.is_approved && r.min_score !== null).length,
    unconfiguredRules: rules.filter((r) => !r.is_approved || r.min_score === null).length,
  };

  return Response.json(
    { certifications, rules, auditLogs, summary },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request): Promise<Response> {
  const auth = await requireStrictAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const ruleId = typeof body.id === "string" ? body.id.trim() : "";
  if (!ruleId) {
    return Response.json({ error: "Falta el identificador de la regla." }, { status: 400 });
  }

  const rawMinScore = body.min_score;
  let minScore: number | null = null;
  if (rawMinScore !== null && rawMinScore !== undefined && rawMinScore !== "") {
    const parsed = Number(rawMinScore);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      return Response.json(
        { error: "La nota mínima aprobatoria debe estar entre 0 y 100." },
        { status: 400 },
      );
    }
    minScore = Number(parsed.toFixed(2));
  }

  const isApproved = Boolean(body.is_approved);
  if (isApproved && minScore === null) {
    return Response.json(
      {
        error:
          "No se puede aprobar una regla sin definir explícitamente una nota mínima oficial aprobada.",
      },
      { status: 400 },
    );
  }

  const rawValidity = body.validity_days;
  let validityDays: number | null = null;
  if (rawValidity !== null && rawValidity !== undefined && rawValidity !== "") {
    const parsed = Math.trunc(Number(rawValidity));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return Response.json(
        { error: "La vigencia en días debe ser un entero positivo." },
        { status: 400 },
      );
    }
    validityDays = parsed;
  }

  const requiresExam = body.requires_exam === undefined ? true : Boolean(body.requires_exam);
  const requiresCompletedPath = Boolean(body.requires_completed_path);
  const notes = typeof body.notes === "string" ? body.notes.trim() || null : null;

  const { data: updatedRule, error } = await auth.db
    .from("certification_rules")
    .update({
      min_score: minScore,
      requires_exam: requiresExam,
      requires_completed_path: requiresCompletedPath,
      validity_days: validityDays,
      is_approved: isApproved,
      approved_by: isApproved ? auth.actor.authUserId : null,
      approved_at: isApproved ? new Date().toISOString() : null,
      notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ruleId)
    .select("*")
    .single();

  if (error || !updatedRule) {
    return Response.json(
      { error: error?.message ?? "No se pudo actualizar la regla de certificación." },
      { status: 500 },
    );
  }

  try {
    await auth.db.from("admin_audit_logs").insert({
      actor_auth_user_id: auth.actor.authUserId,
      actor_email: auth.actor.email,
      action: "update_certification_rule",
      details: {
        rule_id: updatedRule.id,
        name: updatedRule.name,
        academy: updatedRule.academy,
        level: updatedRule.level,
        min_score: updatedRule.min_score,
        requires_exam: updatedRule.requires_exam,
        requires_completed_path: updatedRule.requires_completed_path,
        validity_days: updatedRule.validity_days,
        is_approved: updatedRule.is_approved,
      },
    });
  } catch {
    // Auditoría no bloqueante
  }

  return Response.json(
    { rule: updatedRule, message: "Regla de certificación actualizada correctamente." },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireStrictAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Payload JSON inválido." }, { status: 400 });
  }

  const certId = typeof body.id === "string" ? body.id.trim() : "";
  const reason = typeof body.revoked_reason === "string" ? body.revoked_reason.trim() : "";

  if (!certId) {
    return Response.json({ error: "Falta el identificador de la certificación." }, { status: 400 });
  }
  if (reason.length < 5) {
    return Response.json(
      { error: "Debe registrar un motivo documentado de al menos 5 caracteres para anular la certificación." },
      { status: 400 },
    );
  }

  const { data: existing, error: fetchError } = await auth.db
    .from("certifications")
    .select("id, name, academy, level, status, auth_user_id, advisor_id, advisor_full_name_snapshot, score")
    .eq("id", certId)
    .maybeSingle();

  if (fetchError || !existing) {
    return Response.json({ error: "Certificación no encontrada." }, { status: 404 });
  }

  if (existing.status === "Anulada") {
    return Response.json({ error: "La certificación ya se encuentra anulada." }, { status: 400 });
  }

  // Solo actualiza estado y trazabilidad de anulación; nunca modifica calificaciones históricas (score).
  const { data: updatedCert, error: updateError } = await auth.db
    .from("certifications")
    .update({
      status: "Anulada",
      revoked_at: new Date().toISOString(),
      revoked_by: auth.actor.authUserId,
      revoked_reason: reason,
      updated_at: new Date().toISOString(),
    })
    .eq("id", certId)
    .select("*")
    .single();

  if (updateError || !updatedCert) {
    return Response.json(
      { error: updateError?.message ?? "No se pudo anular la certificación." },
      { status: 500 },
    );
  }

  try {
    await auth.db.from("admin_audit_logs").insert({
      actor_auth_user_id: auth.actor.authUserId,
      actor_email: auth.actor.email,
      target_auth_user_id: existing.auth_user_id,
      action: "revoke_certification",
      details: {
        certification_id: existing.id,
        name: existing.name,
        academy: existing.academy,
        level: existing.level,
        previous_status: existing.status,
        revoked_reason: reason,
        preserved_score: existing.score,
        advisor_full_name_snapshot: existing.advisor_full_name_snapshot,
      },
    });
  } catch {
    // Auditoría no bloqueante
  }

  return Response.json(
    { certification: updatedCert, message: "Certificación anulada con motivo documentado." },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
