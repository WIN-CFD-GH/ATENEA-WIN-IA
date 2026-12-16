"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, Ban, CheckCircle2, History, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { CORPORATE_ACADEMIES, CORPORATE_ACADEMY_BY_ID, type AcademySlug } from "@/lib/domain/academies";
import { cn } from "@/lib/utils";
import type {
  CertificationAuditRow,
  CertificationRecordView,
  CertificationRuleRow,
  CertificationStatusExtended,
} from "@/lib/certifications/types";

interface AdminSummary {
  total: number;
  approved: number;
  pending: number;
  notApproved: number;
  revoked: number;
  approvedRules: number;
  unconfiguredRules: number;
}

interface RuleDraft {
  min_score: string;
  validity_days: string;
  requires_exam: boolean;
  requires_completed_path: boolean;
  is_approved: boolean;
  notes: string;
}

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

function buildRuleDrafts(rules: CertificationRuleRow[]): Record<string, RuleDraft> {
  const drafts: Record<string, RuleDraft> = {};
  for (const r of rules) {
    drafts[r.id] = {
      min_score: r.min_score !== null && r.min_score !== undefined ? String(r.min_score) : "",
      validity_days:
        r.validity_days !== null && r.validity_days !== undefined ? String(r.validity_days) : "",
      requires_exam: Boolean(r.requires_exam),
      requires_completed_path: Boolean(r.requires_completed_path),
      is_approved: Boolean(r.is_approved),
      notes: r.notes ?? "",
    };
  }
  return drafts;
}

export function CertificationsManager() {
  const [academyFilter, setAcademyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [certifications, setCertifications] = useState<CertificationRecordView[]>([]);
  const [rules, setRules] = useState<CertificationRuleRow[]>([]);
  const [ruleDrafts, setRuleDrafts] = useState<Record<string, RuleDraft>>({});
  const [auditLogs, setAuditLogs] = useState<CertificationAuditRow[]>([]);
  const [summary, setSummary] = useState<AdminSummary>({
    total: 0,
    approved: 0,
    pending: 0,
    notApproved: 0,
    revoked: 0,
    approvedRules: 0,
    unconfiguredRules: 0,
  });
  const [loading, setLoading] = useState(true);
  const [savingRuleId, setSavingRuleId] = useState<string | null>(null);
  const [revokingCertId, setRevokingCertId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [submittingRevoke, setSubmittingRevoke] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const buildQueryUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (academyFilter !== "all") params.set("academy", academyFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    const qs = params.toString();
    return qs ? `/api/admin/certificaciones?${qs}` : "/api/admin/certificaciones";
  }, [academyFilter, statusFilter]);

  const reloadData = useCallback(async () => {
    const res = await fetch(buildQueryUrl(), { cache: "no-store" });
    const data = (await res.json()) as {
      certifications?: CertificationRecordView[];
      rules?: CertificationRuleRow[];
      auditLogs?: CertificationAuditRow[];
      summary?: AdminSummary;
      error?: string;
    };
    if (!res.ok) {
      setFeedback({ tone: "err", text: data.error ?? "No se pudieron cargar las certificaciones." });
      return;
    }
    const nextRules = data.rules ?? [];
    setCertifications(data.certifications ?? []);
    setRules(nextRules);
    setRuleDrafts(buildRuleDrafts(nextRules));
    setAuditLogs(data.auditLogs ?? []);
    if (data.summary) setSummary(data.summary);
  }, [buildQueryUrl]);

  useEffect(() => {
    let active = true;
    fetch(buildQueryUrl(), { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          certifications?: CertificationRecordView[];
          rules?: CertificationRuleRow[];
          auditLogs?: CertificationAuditRow[];
          summary?: AdminSummary;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setFeedback({
            tone: "err",
            text: data.error ?? "Error consultando el módulo de certificaciones.",
          });
          return;
        }
        const nextRules = data.rules ?? [];
        setCertifications(data.certifications ?? []);
        setRules(nextRules);
        setRuleDrafts(buildRuleDrafts(nextRules));
        setAuditLogs(data.auditLogs ?? []);
        if (data.summary) setSummary(data.summary);
      })
      .catch(() => {
        if (active) {
          setFeedback({ tone: "err", text: "Error de red al consultar certificaciones." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [buildQueryUrl]);

  const updateDraft = (ruleId: string, patch: Partial<RuleDraft>) => {
    setRuleDrafts((prev) => {
      const current = prev[ruleId];
      if (!current) return prev;
      return {
        ...prev,
        [ruleId]: { ...current, ...patch },
      };
    });
  };

  const handleSaveRule = async (ruleId: string) => {
    const draft = ruleDrafts[ruleId];
    if (!draft) return;

    if (draft.is_approved && draft.min_score.trim() === "") {
      setFeedback({
        tone: "err",
        text: "Debes ingresar una nota mínima oficial aprobada antes de activar la regla.",
      });
      return;
    }

    setSavingRuleId(ruleId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/certificaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: ruleId,
          min_score: draft.min_score.trim() === "" ? null : Number(draft.min_score),
          validity_days: draft.validity_days.trim() === "" ? null : Number(draft.validity_days),
          requires_exam: draft.requires_exam,
          requires_completed_path: draft.requires_completed_path,
          is_approved: draft.is_approved,
          notes: draft.notes,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setFeedback({ tone: "err", text: data.error ?? "No se pudo guardar la regla." });
      } else {
        setFeedback({ tone: "ok", text: data.message ?? "Regla actualizada correctamente." });
        await reloadData();
      }
    } catch {
      setFeedback({ tone: "err", text: "Error de conexión al guardar la regla." });
    } finally {
      setSavingRuleId(null);
    }
  };

  const handleRevokeCert = async (certId: string) => {
    if (revokeReason.trim().length < 5) {
      setFeedback({
        tone: "err",
        text: "Ingresa un motivo documentado de al menos 5 caracteres para anular.",
      });
      return;
    }

    setSubmittingRevoke(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/certificaciones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: certId,
          revoked_reason: revokeReason.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setFeedback({ tone: "err", text: data.error ?? "No se pudo anular la certificación." });
      } else {
        setFeedback({ tone: "ok", text: data.message ?? "Certificación anulada correctamente." });
        setRevokingCertId(null);
        setRevokeReason("");
        await reloadData();
      }
    } catch {
      setFeedback({ tone: "err", text: "Error de conexión al anular la certificación." });
    } finally {
      setSubmittingRevoke(false);
    }
  };

  return (
    <div className="space-y-xl">
      <div className="flex flex-wrap items-center justify-between gap-md rounded-xl border border-line bg-surface-white p-md">
        <div className="flex flex-wrap items-center gap-sm">
          <label className="text-xs font-semibold text-ink-muted" htmlFor="cert-academy-filter">
            Academia:
          </label>
          <select
            id="cert-academy-filter"
            value={academyFilter}
            onChange={(e) => setAcademyFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-sm text-ink"
          >
            <option value="all">Todas las academias</option>
            {CORPORATE_ACADEMIES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <label className="ml-sm text-xs font-semibold text-ink-muted" htmlFor="cert-status-filter">
            Estado:
          </label>
          <select
            id="cert-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface-white px-sm py-1.5 text-sm text-ink"
          >
            <option value="all">Todos</option>
            <option value="Aprobada">Aprobada</option>
            <option value="Pendiente">Pendiente</option>
            <option value="En curso">En curso</option>
            <option value="No aprobada">No aprobada</option>
            <option value="Vencida">Vencida</option>
            <option value="Anulada">Anulada</option>
          </select>
        </div>

        <Badge tone={summary.approvedRules > 0 ? "ready" : "note"}>
          {summary.approvedRules} aprobada(s) · {summary.unconfiguredRules} pendiente(s) de config.
        </Badge>
      </div>

      {feedback ? (
        <Card
          className={
            feedback.tone === "ok"
              ? "border-semantic-success/30 bg-semantic-success-soft/40"
              : "border-semantic-danger/30 bg-semantic-danger-soft/40"
          }
        >
          <p
            className={cn(
              "text-sm font-medium",
              feedback.tone === "ok" ? "text-semantic-success" : "text-semantic-danger",
            )}
          >
            {feedback.text}
          </p>
        </Card>
      ) : null}

      <section
        aria-label="Resumen administrativo de certificaciones"
        className="grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[640px]:grid-cols-1"
      >
        <StatCard emphasis="hero" label="Total registros" value={`${summary.total}`} detail="En public.certifications" />
        <StatCard label="Aprobadas" value={`${summary.approved}`} detail="Certificaciones vigentes" />
        <StatCard label="No aprobadas / Anuladas" value={`${summary.notApproved + summary.revoked}`} detail={`${summary.revoked} anulada(s) con motivo`} />
        <StatCard label="Reglas oficiales" value={`${summary.approvedRules}`} detail={`${summary.unconfiguredRules} sin nota mínima aprobada`} />
      </section>

      <Card
        eyebrow="Configuración oficial"
        title="Reglas de certificación por academia y nivel"
        action={<ShieldCheck aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {loading ? (
          <div className="p-lg text-sm text-ink-muted">Cargando reglas de certificación...</div>
        ) : rules.length === 0 ? (
          <div className="p-lg text-sm text-ink-muted">No hay reglas registradas para el filtro actual.</div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[920px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Regla / Nivel</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Nota mínima (0-100)</th>
                  <th className={TABLE.th}>Vigencia (días)</th>
                  <th className={TABLE.th}>Requisitos</th>
                  <th className={TABLE.th}>Aprobación oficial</th>
                  <th className={TABLE.th}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => {
                  const draft = ruleDrafts[rule.id];
                  if (!draft) return null;
                  const academyLabel =
                    CORPORATE_ACADEMY_BY_ID[rule.academy as AcademySlug]?.label ?? rule.academy;

                  return (
                    <tr key={rule.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>
                        <div>{rule.name}</div>
                        <div className="text-xs text-ink-muted">Nivel: {rule.level}</div>
                      </td>
                      <td className={TABLE.td}>{academyLabel}</td>
                      <td className={TABLE.td}>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.5"
                          placeholder="Sin definir"
                          value={draft.min_score}
                          onChange={(e) => updateDraft(rule.id, { min_score: e.target.value })}
                          className="w-28 rounded-lg border border-line bg-surface-white px-sm py-1 text-sm text-ink"
                        />
                      </td>
                      <td className={TABLE.td}>
                        <input
                          type="number"
                          min={1}
                          placeholder="Ilimitada"
                          value={draft.validity_days}
                          onChange={(e) => updateDraft(rule.id, { validity_days: e.target.value })}
                          className="w-24 rounded-lg border border-line bg-surface-white px-sm py-1 text-sm text-ink"
                        />
                      </td>
                      <td className={TABLE.td}>
                        <div className="flex flex-col gap-1 text-xs">
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={draft.requires_exam}
                              onChange={(e) =>
                                updateDraft(rule.id, { requires_exam: e.target.checked })
                              }
                            />
                            Requiere examen oficial
                          </label>
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={draft.requires_completed_path}
                              onChange={(e) =>
                                updateDraft(rule.id, {
                                  requires_completed_path: e.target.checked,
                                })
                              }
                            />
                            Requiere ruta completada
                          </label>
                        </div>
                      </td>
                      <td className={TABLE.td}>
                        <label className="flex items-center gap-1.5 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={draft.is_approved}
                            onChange={(e) =>
                              updateDraft(rule.id, { is_approved: e.target.checked })
                            }
                          />
                          {draft.is_approved ? (
                            <span className="text-semantic-success">Aprobada</span>
                          ) : (
                            <span className="text-ink-muted">Pendiente</span>
                          )}
                        </label>
                      </td>
                      <td className={TABLE.td}>
                        <Button
                          variant="secondary"
                          disabled={savingRuleId === rule.id}
                          onClick={() => handleSaveRule(rule.id)}
                          icon={<CheckCircle2 aria-hidden="true" className="size-4" />}
                        >
                          {savingRuleId === rule.id ? "Guardando..." : "Guardar"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card
        eyebrow="Registro histórico (puntajes protegidos)"
        title="Certificaciones emitidas, pendientes y anuladas"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {loading ? (
          <div className="p-lg text-sm text-ink-muted">Cargando certificaciones...</div>
        ) : certifications.length === 0 ? (
          <div className="p-xl text-center text-sm text-ink-muted">
            No existen certificaciones registradas con los filtros seleccionados.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[920px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Titular (Identidad histórica)</th>
                  <th className={TABLE.th}>Certificación</th>
                  <th className={TABLE.th}>Academia / Equipo</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Nota (solo lectura)</th>
                  <th className={TABLE.th}>Estado</th>
                  <th className={TABLE.th}>Emisión / Anulación</th>
                  <th className={TABLE.th}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {certifications.map((cert) => {
                  const academyLabel =
                    CORPORATE_ACADEMY_BY_ID[cert.academy as AcademySlug]?.label ?? cert.academy_label;
                  const holderName =
                    cert.advisor_full_name_snapshot ?? cert.advisor_name ?? cert.advisor_id;
                  const isRevoking = revokingCertId === cert.id;

                  return (
                    <tr key={cert.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>
                        <div>{holderName}</div>
                        <div className="text-xs text-ink-muted">
                          {cert.advisor_document_snapshot ?? cert.advisor_id}
                        </div>
                      </td>
                      <td className={TABLE.td}>
                        <div className="font-medium text-ink">{cert.name}</div>
                        <div className="text-xs text-ink-muted">Nivel: {cert.level}</div>
                      </td>
                      <td className={TABLE.td}>
                        <div>{academyLabel}</div>
                        <div className="text-xs text-ink-muted">{cert.team ?? "—"}</div>
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {cert.score !== null ? (
                          <span>
                            {cert.score}
                            {cert.min_score_required !== null ? ` / ${cert.min_score_required}` : ""}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={STATUS_TONE[cert.status] ?? "neutral"}>{cert.status}</Badge>
                      </td>
                      <td className={cn(TABLE.td, "text-xs text-ink-muted")}>
                        {cert.status === "Anulada" ? (
                          <div>
                            <div className="font-medium text-semantic-danger">
                              Anulada: {formatDate(cert.revoked_at)}
                            </div>
                            <div>{cert.revoked_reason ?? "Sin motivo"}</div>
                          </div>
                        ) : (
                          <div>
                            <div>Emisión: {formatDate(cert.issued_date)}</div>
                            {cert.expires_at ? <div>Vence: {formatDate(cert.expires_at)}</div> : null}
                          </div>
                        )}
                      </td>
                      <td className={TABLE.td}>
                        {cert.status === "Anulada" ? (
                          <span className="text-xs text-ink-muted">Anulada</span>
                        ) : isRevoking ? (
                          <div className="flex flex-col gap-xs">
                            <input
                              type="text"
                              placeholder="Motivo de anulación..."
                              value={revokeReason}
                              onChange={(e) => setRevokeReason(e.target.value)}
                              className="w-48 rounded-lg border border-line bg-surface-white px-xs py-1 text-xs text-ink"
                            />
                            <div className="flex gap-xs">
                              <Button
                                variant="secondary"
                                disabled={submittingRevoke}
                                onClick={() => handleRevokeCert(cert.id)}
                              >
                                {submittingRevoke ? "..." : "Confirmar"}
                              </Button>
                              <Button
                                variant="ghost"
                                onClick={() => {
                                  setRevokingCertId(null);
                                  setRevokeReason("");
                                }}
                              >
                                Cancelar
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            onClick={() => {
                              setRevokingCertId(cert.id);
                              setRevokeReason("");
                            }}
                            icon={<Ban aria-hidden="true" className="size-4 text-semantic-danger" />}
                          >
                            Anular
                          </Button>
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

      <Card
        eyebrow="Trazabilidad"
        title="Historial de auditoría de certificaciones"
        action={<History aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {auditLogs.length === 0 ? (
          <div className="p-lg text-sm text-ink-muted">
            Aún no hay eventos de auditoría de certificaciones registrados.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[720px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Fecha</th>
                  <th className={TABLE.th}>Actor</th>
                  <th className={TABLE.th}>Acción</th>
                  <th className={TABLE.th}>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "text-xs text-ink-muted")}>{formatDate(log.created_at)}</td>
                    <td className={cn(TABLE.td, "text-xs")}>{log.actor_email ?? "Sistema"}</td>
                    <td className={TABLE.td}>
                      <Badge tone="note">{log.action}</Badge>
                    </td>
                    <td className={cn(TABLE.td, "text-xs text-ink-muted")}>
                      {typeof log.details?.name === "string"
                        ? `${log.details.name}${typeof log.details?.revoked_reason === "string" ? ` · Motivo: ${log.details.revoked_reason}` : ""}`
                        : JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
