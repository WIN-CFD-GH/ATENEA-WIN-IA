"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, ShieldCheck } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { CORPORATE_ACADEMY_BY_ID, type AcademySlug } from "@/lib/domain/academies";
import { cn } from "@/lib/utils";
import type {
  CertificationRecordView,
  CertificationRuleRow,
  CertificationStatusExtended,
} from "@/lib/certifications/types";

interface AdvisorIdentitySummary {
  id: string;
  nombres: string;
  apellidos: string;
  tipo_documento: string;
  numero_documento: string | null;
  equipo: string;
  academia_principal: string;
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

export default function MisCertificacionesPage() {
  const filter = useAcademyFilter();
  const [certifications, setCertifications] = useState<CertificationRecordView[]>([]);
  const [rules, setRules] = useState<CertificationRuleRow[]>([]);
  const [identity, setIdentity] = useState<AdvisorIdentitySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/certifications/me", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          certifications?: CertificationRecordView[];
          rules?: CertificationRuleRow[];
          identity?: AdvisorIdentitySummary | null;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "No se pudieron cargar tus certificaciones.");
          return;
        }
        setCertifications(data.certifications ?? []);
        setRules(data.rules ?? []);
        setIdentity(data.identity ?? null);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Error de conexión al consultar tus certificaciones.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleCerts = useMemo(
    () =>
      certifications.filter((cert) =>
        filter.selected === "all" ? true : cert.academy === filter.selected,
      ),
    [certifications, filter.selected],
  );

  const visibleRules = useMemo(
    () =>
      rules.filter((rule) =>
        filter.selected === "all" ? true : rule.academy === filter.selected,
      ),
    [rules, filter.selected],
  );

  const approvedCount = visibleCerts.filter((c) => c.status === "Aprobada").length;
  const pendingCount = visibleCerts.filter(
    (c) => c.status === "Pendiente" || c.status === "En curso",
  ).length;
  const inactiveCount = visibleCerts.filter(
    (c) => c.status === "No aprobada" || c.status === "Vencida" || c.status === "Anulada",
  ).length;

  return (
    <RoleGuard permission="view:mis-certificaciones">
      <PageHeader
        eyebrow="Certificaciones Automáticas · Asesor"
        title="Mis Certificaciones"
        description="Historial individual de certificaciones emitidas automáticamente a partir de tus evaluaciones oficiales."
        meta={
          identity ? (
            <Badge tone="note">
              Identidad activa: {identity.nombres} {identity.apellidos} · {identity.tipo_documento}{" "}
              {identity.numero_documento ?? ""}
            </Badge>
          ) : undefined
        }
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
            <Link
              href="/mi-ruta"
              className="inline-flex items-center gap-xs rounded-lg bg-win-orange px-md py-2 text-sm font-medium text-white transition hover:bg-win-orange/90"
            >
              Ir a Mi Ruta de Aprendizaje
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        }
      />

      {error ? (
        <Card className="mb-lg border-semantic-danger/30 bg-semantic-danger-soft/40">
          <p className="text-sm font-medium text-semantic-danger">{error}</p>
        </Card>
      ) : null}

      <section aria-label="Resumen de certificaciones" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard emphasis="hero" label="Aprobadas" value={`${approvedCount}`} detail="Certificaciones vigentes" />
        <StatCard label="En curso / Pendientes" value={`${pendingCount}`} detail="Evaluación o requisito pendiente" />
        <StatCard
          label="No aprobadas / Vencidas / Anuladas"
          value={`${inactiveCount}`}
          detail="Requieren nueva evaluación oficial"
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Historial de certificaciones"
        title="Certificaciones obtenidas y evaluaciones registradas"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {loading ? (
          <div className="p-lg text-sm text-ink-muted">Cargando certificaciones reales...</div>
        ) : visibleCerts.length === 0 ? (
          <div className="p-xl text-center">
            <p className="text-sm font-semibold text-ink">Aún no tienes certificaciones obtenidas.</p>
            <p className="mt-xs text-xs text-ink-muted">
              Las certificaciones se emiten automáticamente cuando apruebas una evaluación oficial asignada según las reglas vigentes de tu academia.
            </p>
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[760px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Certificación</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Nivel</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Resultado</th>
                  <th className={TABLE.th}>Emisión / Vigencia</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {visibleCerts.map((cert) => {
                  const academyLabel =
                    CORPORATE_ACADEMY_BY_ID[cert.academy as AcademySlug]?.label ?? cert.academy_label;
                  return (
                    <tr key={cert.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>
                        <div>{cert.name}</div>
                        {cert.advisor_full_name_snapshot ? (
                          <div className="mt-0.5 text-xs text-ink-muted">
                            Titular: {cert.advisor_full_name_snapshot}
                          </div>
                        ) : null}
                        {cert.status === "Anulada" && cert.revoked_reason ? (
                          <div className="mt-1 text-xs text-semantic-danger">
                            Motivo anulación: {cert.revoked_reason}
                          </div>
                        ) : null}
                      </td>
                      <td className={TABLE.td}>{academyLabel}</td>
                      <td className={TABLE.td}>{cert.level}</td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {cert.score !== null ? (
                          <span className="font-semibold text-ink">
                            {cert.score}
                            {cert.min_score_required !== null ? ` / ${cert.min_score_required}` : ""}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={cn(TABLE.td, "text-ink-muted")}>
                        <div>{formatDate(cert.issued_date)}</div>
                        {cert.expires_at ? (
                          <div className="text-xs">Vence: {formatDate(cert.expires_at)}</div>
                        ) : null}
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={STATUS_TONE[cert.status] ?? "neutral"}>{cert.status}</Badge>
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
        className="mt-xl"
        eyebrow="Requisitos por academia"
        title="Reglas oficiales de certificación disponibles"
        action={<ShieldCheck aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {visibleRules.length === 0 ? (
          <div className="p-lg text-sm text-ink-muted">
            No hay reglas de certificación registradas para tus academias habilitadas.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[640px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Certificación</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Nivel</th>
                  <th className={TABLE.th}>Nota mínima oficial</th>
                  <th className={TABLE.th}>Estado de regla</th>
                </tr>
              </thead>
              <tbody>
                {visibleRules.map((rule) => {
                  const academyLabel =
                    CORPORATE_ACADEMY_BY_ID[rule.academy]?.label ?? rule.academy;
                  const ready = rule.is_approved && rule.min_score !== null;
                  return (
                    <tr key={rule.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{rule.name}</td>
                      <td className={TABLE.td}>{academyLabel}</td>
                      <td className={TABLE.td}>{rule.level}</td>
                      <td className={TABLE.td}>
                        {rule.min_score !== null ? `${rule.min_score}/100` : "Pendiente de definición"}
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={ready ? "ready" : "note"}>
                          {ready ? "Regla oficial aprobada" : "Pendiente de configuración"}
                        </Badge>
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
