"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { PersonalizedFeedbackView } from "@/components/coaching/personalized-feedback-view";
import { AcademyFilterBar, useAcademyFilter } from "@/components/learning/academy-filter-bar";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import type { PersonalizedFeedbackReport } from "@/lib/coach/personalized-feedback";
import type { AcademySlug } from "@/lib/domain/academies";

type FeedbackApiPayload = {
  reportsByAcademy?: Partial<Record<AcademySlug, PersonalizedFeedbackReport>>;
  enabledAcademies?: AcademySlug[];
  primaryAcademy?: AcademySlug;
  error?: string;
};

export default function MiRetroalimentacionPage() {
  const filter = useAcademyFilter();
  const [data, setData] = useState<FeedbackApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/feedback/me", { cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json()) as FeedbackApiPayload;
        if (!active) return;
        if (!res.ok) {
          setError(body.error ?? "No se pudo cargar tu retroalimentación.");
          return;
        }
        setData(body);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Error de conexión al consultar tu retroalimentación.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enabled = data?.enabledAcademies ?? [];
  const activeAcademy: AcademySlug =
    filter.selected !== "all" && enabled.includes(filter.selected)
      ? filter.selected
      : data?.primaryAcademy ?? enabled[0] ?? "comercial";
  const report = data?.reportsByAcademy?.[activeAcademy] ?? null;

  return (
    <RoleGuard permission="view:mis-reportes">
      <PageHeader
        eyebrow="Mi Capacitación · Prioridad 8C"
        title="Mi Retroalimentación"
        description="Fortalezas verificables, brechas recurrentes, comparativa histórica y próxima práctica recomendada según tus sesiones reales."
        actions={
          <AcademyFilterBar
            selected={filter.selected}
            onSelect={filter.setSelected}
            enabledAcademies={filter.enabledAcademies}
            showAllOption={false}
          />
        }
      />

      {loading ? (
        <Card eyebrow="Cargando" title="Analizando historial en Supabase…">
          <p className="text-meta text-ink-muted">Consultando tus prácticas y escenarios autorizados.</p>
        </Card>
      ) : error ? (
        <Card eyebrow="Error" title="No se pudo cargar la retroalimentación">
          <p className="text-meta text-ink-muted">{error}</p>
        </Card>
      ) : report ? (
        <PersonalizedFeedbackView report={report} />
      ) : (
        <Card
          eyebrow="Sin datos"
          title="Sin retroalimentación disponible"
          description="Completa una práctica en tu academia asignada para generar tu diagnóstico."
        >
          <Sparkles aria-hidden="true" className="size-4 text-ink-muted" />
        </Card>
      )}
    </RoleGuard>
  );
}
