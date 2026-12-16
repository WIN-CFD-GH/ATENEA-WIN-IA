"use client";

import { ArrowRight, Award } from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import type { AcademySlug } from "@/lib/domain/academies";
import type { AcademyId, CertificationStatus } from "@/lib/domain/learning-paths";
import { ADVISOR_CERTIFICATIONS } from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<CertificationStatus, BadgeTone> = {
  Aprobada: "ready",
  "En curso": "progress",
  Pendiente: "neutral",
  Vencida: "failed",
};

const toAcademySlug = (academy: AcademyId): AcademySlug =>
  academy === "at" ? "atencion-tecnologica" : academy;

export default function MisCertificacionesPage() {
  const filter = useAcademyFilter();
  const visibleCerts = ADVISOR_CERTIFICATIONS.filter((c) => filter.matchesAcademy(toAcademySlug(c.academy)));

  const approvedCount = visibleCerts.filter((c) => c.status === "Aprobada").length;
  const inProgressCount = visibleCerts.filter((c) => c.status === "En curso").length;
  const pendingOrExpiredCount = visibleCerts.filter(
    (c) => c.status === "Pendiente" || c.status === "Vencida",
  ).length;

  return (
    <RoleGuard permission="view:mis-certificaciones">
      <PageHeader
        eyebrow="Mi Capacitación · Segregación por Academia"
        title="Mis Certificaciones"
        description="Consulta el estado de tus certificaciones según tu academia habilitada."
        meta={<Badge tone="ready">Modo Asesor</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <AcademyFilterBar
              selected={filter.selected}
              onSelect={filter.setSelected}
              enabledAcademies={filter.enabledAcademies}
              showAllOption={filter.role === "administrador" || filter.enabledAcademies.length > 1}
            />
            <ButtonLink href="/mi-ruta" icon={<ArrowRight aria-hidden="true" className="size-4" />}>
              Ir a Mi Ruta de Aprendizaje
            </ButtonLink>
          </div>
        }
      />

      <section aria-label="Resumen de certificaciones" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard emphasis="hero" label="Aprobadas" value={`${approvedCount}`} detail="Certificaciones vigentes" />
        <StatCard label="En curso" value={`${inProgressCount}`} detail="En evaluación o avance" />
        <StatCard label="Pendientes / Vencidas" value={`${pendingOrExpiredCount}`} detail="Requieren examen o renovación" />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Historial de certificaciones"
        title="Detalle por academia y nivel"
        action={<Award aria-hidden="true" className="size-5 text-win-orange" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[600px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Nombre</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Nivel</th>
                <th className={TABLE.th}>Fecha</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {visibleCerts.map((cert) => (
                <tr key={cert.id} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{cert.name}</td>
                  <td className={TABLE.td}>{cert.academyLabel}</td>
                  <td className={TABLE.td}>{cert.level}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>{cert.date}</td>
                  <td className={TABLE.td}>
                    <Badge tone={STATUS_TONE[cert.status]}>{cert.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </RoleGuard>
  );
}
