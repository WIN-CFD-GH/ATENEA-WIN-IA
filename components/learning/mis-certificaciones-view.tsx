"use client";

import { ArrowRight, Award } from "lucide-react";

import {
  AcademyFilter,
  useAccessibleAcademies,
} from "@/components/shared/academy-filter";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import type { CertificationStatus } from "@/lib/domain/learning-paths";
import { ADVISOR_CERTIFICATIONS } from "@/lib/mock/learning-paths";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<CertificationStatus, BadgeTone> = {
  Aprobada: "ready",
  "En curso": "progress",
  Pendiente: "neutral",
  Vencida: "failed",
};

export function MisCertificacionesView() {
  const {
    accessibleAcademies,
    selectedAcademy,
    setSelectedAcademy,
    matchesAcademy,
  } = useAccessibleAcademies(["comercial", "atc"]);

  const visibleCertifications = ADVISOR_CERTIFICATIONS.filter((cert) =>
    matchesAcademy(cert.academy),
  );

  const approvedCount = visibleCertifications.filter(
    (c) => c.status === "Aprobada",
  ).length;
  const inProgressCount = visibleCertifications.filter(
    (c) => c.status === "En curso",
  ).length;
  const pendingOrExpiredCount = visibleCertifications.filter(
    (c) => c.status === "Pendiente" || c.status === "Vencida",
  ).length;

  return (
    <>
      <PageHeader
        eyebrow="Mi Capacitación · Prioridad 2"
        title="Mis Certificaciones"
        description="Consulta el estado de tus certificaciones por academia y nivel."
        meta={<Badge tone="ready">Modo Asesor</Badge>}
        actions={
          <ButtonLink href="/mi-ruta" icon={<ArrowRight aria-hidden="true" className="size-4" />}>
            Ir a Mi Ruta de Aprendizaje
          </ButtonLink>
        }
      />

      <AcademyFilter
        academies={accessibleAcademies}
        value={selectedAcademy}
        onChange={setSelectedAcademy}
        className="mb-lg"
      />

      <section
        aria-label="Resumen de certificaciones"
        className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1"
      >
        <StatCard
          emphasis="hero"
          label="Aprobadas"
          value={`${approvedCount}`}
          detail="Certificaciones vigentes"
        />
        <StatCard
          label="En curso"
          value={`${inProgressCount}`}
          detail="En evaluación o avance"
        />
        <StatCard
          label="Pendientes / Vencidas"
          value={`${pendingOrExpiredCount}`}
          detail="Requieren examen o renovación"
        />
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
              {visibleCertifications.map((cert) => (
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
    </>
  );
}
