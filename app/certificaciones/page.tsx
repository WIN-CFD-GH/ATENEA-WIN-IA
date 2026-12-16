import { Award } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { CORPORATE_ACADEMY_BY_ID, normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import { formatAdvisorShortName, loadSupervisorTeamData } from "@/lib/supervisor/team-data";
import { supabaseAdminConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type {
  CertificationRecordView,
  CertificationRuleRow,
  CertificationStatusExtended,
} from "@/lib/certifications/types";

export const dynamic = "force-dynamic";

const STATUS_TONE: Record<CertificationStatusExtended, "ready" | "progress" | "failed" | "note" | "neutral"> = {
  Aprobada: "ready",
  "En curso": "progress",
  Pendiente: "note",
  "No aprobada": "failed",
  Vencida: "failed",
  Anulada: "neutral",
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("es-PE", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default async function CertificacionesPage() {
  const teamData = await loadSupervisorTeamData();

  let teamCerts: CertificationRecordView[] = [];
  let rules: CertificationRuleRow[] = [];

  if (teamData.authenticated && teamData.authorized && supabaseAdminConfigured()) {
    const db = createSupabaseAdminClient();
    const advisorIds = teamData.advisors.map((a) => a.authUserId);
    const allowedAcademies = Array.from(
      new Set(
        teamData.advisors
          .flatMap((a) => [a.primaryAcademy, ...a.enabledAcademies])
          .map((a) => normalizeAcademySlug(a))
          .filter((a): a is AcademySlug => Boolean(a)),
      ),
    );

    if (advisorIds.length > 0) {
      const certsRes = await db
        .from("certifications")
        .select("*")
        .in("auth_user_id", advisorIds)
        .order("created_at", { ascending: false });
      teamCerts = (certsRes.data ?? []) as CertificationRecordView[];
    }

    if (allowedAcademies.length > 0) {
      const rulesRes = await db
        .from("certification_rules")
        .select("*")
        .in("academy", allowedAcademies)
        .order("academy", { ascending: true });
      rules = (rulesRes.data ?? []) as CertificationRuleRow[];
    }
  }

  const certByUser = new Map<string, CertificationRecordView[]>();
  for (const cert of teamCerts) {
    if (!cert.auth_user_id) continue;
    const list = certByUser.get(cert.auth_user_id) ?? [];
    list.push(cert);
    certByUser.set(cert.auth_user_id, list);
  }

  const certifiedUsersCount = teamData.advisors.filter((advisor) =>
    (certByUser.get(advisor.authUserId) ?? []).some((c) => c.status === "Aprobada"),
  ).length;
  const pendingOrGapCount = teamData.advisors.length - certifiedUsersCount;
  const approvedCertsCount = teamCerts.filter((c) => c.status === "Aprobada").length;
  const approvedRulesCount = rules.filter((r) => r.is_approved && r.min_score !== null).length;

  return (
    <RoleGuard permission="view:certificaciones">
      <PageHeader
        eyebrow="Seguimiento · Supervisor"
        title="Certificaciones del Equipo"
        description="Seguimiento real de certificaciones obtenidas, evaluaciones no aprobadas y brechas de certificación de tu equipo asignado."
        meta={
          <Badge tone={approvedRulesCount > 0 ? "ready" : "note"}>
            {approvedRulesCount > 0
              ? `${approvedRulesCount} regla(s) oficial(es) activa(s)`
              : "Reglas pendientes de aprobación"}
          </Badge>
        }
      />

      {!teamData.authorized ? (
        <Card className="mb-lg border-semantic-danger/30 bg-semantic-danger-soft/40">
          <p className="text-sm font-medium text-semantic-danger">
            No cuentas con permisos de supervisor para consultar las certificaciones de equipo.
          </p>
        </Card>
      ) : null}

      <section aria-label="Resumen de certificaciones del equipo" className="grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[640px]:grid-cols-1">
        <StatCard emphasis="hero" label="Asesores en equipo" value={`${teamData.advisors.length}`} detail={teamData.scopeLabel} />
        <StatCard label="Asesores certificados" value={`${certifiedUsersCount}`} detail="Con al menos 1 certificación aprobada" />
        <StatCard label="Brechas pendientes" value={`${pendingOrGapCount}`} detail="Sin certificación vigente" />
        <StatCard label="Emisiones aprobadas" value={`${approvedCertsCount}`} detail="Registros reales en Supabase" />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Equipo asignado"
        title="Estado de certificaciones y brechas por asesor"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {teamData.advisors.length === 0 ? (
          <div className="p-xl text-center text-sm text-ink-muted">
            No tienes asesores asignados en tu equipo o academia para consultar certificaciones.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[780px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Asesor</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Equipo</th>
                  <th className={TABLE.th}>Última certificación / Resultado</th>
                  <th className={TABLE.th}>Estado</th>
                  <th className={TABLE.th}>Brecha</th>
                </tr>
              </thead>
              <tbody>
                {teamData.advisors.map((advisor) => {
                  const advisorCerts = certByUser.get(advisor.authUserId) ?? [];
                  const latestCert = advisorCerts[0] ?? null;
                  const hasApproved = advisorCerts.some((c) => c.status === "Aprobada");
                  const academySlug = normalizeAcademySlug(advisor.primaryAcademy);
                  const academyLabel = academySlug
                    ? CORPORATE_ACADEMY_BY_ID[academySlug].label
                    : advisor.primaryAcademy;
                  const academyHasApprovedRule = rules.some(
                    (r) => r.academy === academySlug && r.is_approved && r.min_score !== null,
                  );

                  return (
                    <tr key={advisor.authUserId} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>
                        <div>{formatAdvisorShortName(advisor)}</div>
                        <div className="text-xs text-ink-muted">{advisor.correo}</div>
                      </td>
                      <td className={TABLE.td}>{academyLabel}</td>
                      <td className={TABLE.td}>{advisor.teamName ?? "—"}</td>
                      <td className={TABLE.td}>
                        {latestCert ? (
                          <div>
                            <div className="font-medium text-ink">{latestCert.name}</div>
                            <div className="text-xs text-ink-muted">
                              Nota: {latestCert.score ?? "—"}
                              {latestCert.min_score_required !== null
                                ? ` / ${latestCert.min_score_required}`
                                : ""}{" "}
                              · {formatDate(latestCert.issued_date ?? latestCert.created_at)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-muted">Sin evaluaciones certificables</span>
                        )}
                      </td>
                      <td className={TABLE.td}>
                        {latestCert ? (
                          <Badge tone={STATUS_TONE[latestCert.status] ?? "neutral"}>
                            {latestCert.status}
                          </Badge>
                        ) : (
                          <Badge tone="neutral">Pendiente</Badge>
                        )}
                      </td>
                      <td className={TABLE.td}>
                        {hasApproved ? (
                          <Badge tone="ready">Al día</Badge>
                        ) : !academyHasApprovedRule ? (
                          <Badge tone="note">Regla pendiente de aprobación</Badge>
                        ) : (
                          <Badge tone="failed">Requiere evaluación aprobada</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </RoleGuard>
  );
}
