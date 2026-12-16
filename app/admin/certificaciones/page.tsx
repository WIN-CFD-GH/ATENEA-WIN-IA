import { Award, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administración de Certificaciones · Administrador",
};

type CertificationRow = {
  id: string;
  name: string;
  academy: string;
  academy_label: string;
  level: string;
  advisor_id: string;
  advisor_name: string | null;
  advisor_full_name_snapshot: string | null;
  team: string | null;
  status: string;
  score: number | string | null;
  issued_date: string | null;
  expires_at: string | null;
  created_at: string;
};

function statusTone(status: string): BadgeTone {
  if (status === "Aprobada") return "ready";
  if (status === "En curso") return "progress";
  if (status === "Vencida") return "failed";
  return "neutral";
}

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

async function fetchCertifications(): Promise<{
  certifications: CertificationRow[];
  errorMessage: string | null;
  configured: boolean;
}> {
  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    return {
      certifications: [],
      errorMessage: null,
      configured: false,
    };
  }

  try {
    const db = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const { data, error } = await db
      .from("certifications")
      .select(
        "id, name, academy, academy_label, level, advisor_id, advisor_name, advisor_full_name_snapshot, team, status, score, issued_date, expires_at, created_at",
      )
      .order("created_at", { ascending: false });

    if (error) {
      return {
        certifications: [],
        errorMessage: error.message,
        configured: true,
      };
    }

    return {
      certifications: (data ?? []) as CertificationRow[],
      errorMessage: null,
      configured: true,
    };
  } catch (err) {
    return {
      certifications: [],
      errorMessage: err instanceof Error ? err.message : "Error al consultar public.certifications.",
      configured: true,
    };
  }
}

export default async function AdminCertificacionesPage() {
  const { certifications, errorMessage, configured } = await fetchCertifications();

  const totalCount = certifications.length;
  const approvedCount = certifications.filter((row) => row.status === "Aprobada").length;
  const inProgressCount = certifications.filter(
    (row) => row.status === "En curso" || row.status === "Pendiente",
  ).length;
  const expiredCount = certifications.filter((row) => row.status === "Vencida").length;

  return (
    <RoleGuard permission="view:admin-certificaciones">
      <PageHeader
        eyebrow="Vista Administrador · Prioridad 2"
        title="Administración de Certificaciones"
        description="Registro real de certificaciones emitidas y en curso en Supabase (public.certifications)."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      {!configured ? (
        <Notice tone="note" title="Supabase no configurado">
          Configura las variables de entorno de Supabase para consultar las certificaciones reales de <code>public.certifications</code>.
        </Notice>
      ) : errorMessage ? (
        <Notice tone="note" title="No se pudo consultar public.certifications">
          {errorMessage}
        </Notice>
      ) : (
        <Notice tone="info" title="Registro oficial conectado a Supabase">
          Los datos mostrados provienen directamente de <code>public.certifications</code>. No se generan certificaciones simuladas.
        </Notice>
      )}

      <section
        aria-label="Resumen de certificaciones"
        className="mt-xl grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1"
      >
        <StatCard
          label="Total registradas"
          value={String(totalCount)}
          detail="Filas en public.certifications"
          icon={<Award aria-hidden="true" />}
        />
        <StatCard
          label="Aprobadas"
          value={String(approvedCount)}
          detail="Certificaciones vigentes emitidas"
          icon={<CheckCircle2 aria-hidden="true" />}
        />
        <StatCard
          label="Pendientes / En curso"
          value={String(inProgressCount)}
          detail="En proceso de evaluación"
          icon={<Clock aria-hidden="true" />}
        />
        <StatCard
          label="Vencidas"
          value={String(expiredCount)}
          detail="Requieren recertificación"
          icon={<ShieldAlert aria-hidden="true" />}
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Catálogo oficial"
        title="Certificaciones en base de datos"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        {certifications.length === 0 ? (
          <div className="p-xl text-meta text-ink-muted">
            No existen certificaciones registradas en <code>public.certifications</code> todavía. Cuando un asesor complete y apruebe una evaluación en Modo Examen, el registro aparecerá aquí.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[700px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Certificación</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Nivel</th>
                  <th className={TABLE.th}>Asesor</th>
                  <th className={TABLE.th}>Estado</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Nota</th>
                  <th className={TABLE.th}>Emisión / Vigencia</th>
                </tr>
              </thead>
              <tbody>
                {certifications.map((cert) => {
                  const advisorDisplay =
                    cert.advisor_full_name_snapshot?.trim() ||
                    cert.advisor_name?.trim() ||
                    cert.advisor_id;
                  const numericScore =
                    cert.score === null || cert.score === undefined ? null : Number(cert.score);

                  return (
                    <tr key={cert.id} className={TABLE.row}>
                      <td className={cn(TABLE.td, "font-medium text-ink")}>{cert.name}</td>
                      <td className={TABLE.td}>{cert.academy_label || cert.academy}</td>
                      <td className={TABLE.td}>{cert.level}</td>
                      <td className={TABLE.td}>
                        <div className="flex flex-col">
                          <span className="text-ink">{advisorDisplay}</span>
                          {cert.team ? (
                            <span className="text-micro text-ink-muted">{cert.team}</span>
                          ) : null}
                        </div>
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={statusTone(cert.status)}>{cert.status}</Badge>
                      </td>
                      <td className={cn(TABLE.td, TABLE.num)}>
                        {numericScore !== null && Number.isFinite(numericScore)
                          ? `${numericScore.toFixed(1)}/100`
                          : "—"}
                      </td>
                      <td className={cn(TABLE.td, "text-meta text-ink-muted")}>
                        {formatDate(cert.issued_date)}
                        {cert.expires_at ? ` · vence ${formatDate(cert.expires_at)}` : ""}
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
