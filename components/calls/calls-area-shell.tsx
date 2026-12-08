"use client";

import { useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { StatCard } from "@/components/ui/stat-card";
import { ATC_RUBRIC_NAME } from "@/lib/domain/atc-rubric";
import type { AtcCall } from "@/lib/mock/atc-calls";
import { cn } from "@/lib/utils";

import { AtcCallsTable } from "./atc-calls-table";

export type CallAreaId = "ventas" | "atc" | "fidelizaciones" | "reclamos" | "at";

const AREAS: readonly { id: CallAreaId; label: string; status: "active" | "prepared" }[] = [
  { id: "ventas", label: "Ventas", status: "active" },
  { id: "atc", label: "ATC", status: "active" },
  { id: "fidelizaciones", label: "Fidelizaciones", status: "prepared" },
  { id: "reclamos", label: "Reclamos", status: "prepared" },
  { id: "at", label: "Atención Tecnológica", status: "prepared" },
];

const PREPARED_INFO: Record<
  Exclude<CallAreaId, "ventas" | "atc">,
  { title: string; eyebrow: string; description: string; criteria: readonly string[] }
> = {
  fidelizaciones: {
    eyebrow: "Área preparada · Fidelizaciones",
    title: "Análisis de llamadas de Fidelizaciones (en preparación)",
    description:
      "Módulo reservado para auditar llamadas de retención, aplicación de ofertas de permanencia, excepciones de suspensión (+60 días) y cumplimiento de guiones autorizados.",
    criteria: ["Sondeo del motivo de baja", "Argumentación de retención", "Validación de identidad y token", "Registro de acuerdo o baja"],
  },
  reclamos: {
    eyebrow: "Área preparada · Reclamos",
    title: "Análisis de llamadas de Reclamos (en preparación)",
    description:
      "Módulo reservado para evaluar atención de reclamos formales, quejas y apelaciones bajo normativa OSIPTEL, plazos regulatorios y entrega de código SAR.",
    criteria: ["Contención sin confrontación", "Validación completa del titular", "Lectura íntegra de solicitud/resolución", "Cumplimiento de plazos OSIPTEL"],
  },
  at: {
    eyebrow: "Área preparada · Atención Tecnológica",
    title: "Análisis de llamadas de Atención Tecnológica (en preparación)",
    description:
      "Módulo reservado para auditar soporte técnico de 1ra y 2da línea, descartes de red (WiFi, Router, LOS Verde/Rojo, Gamer), agendamiento de visitas técnicas y speech OSIPTEL.",
    criteria: ["Aplicación de descartes técnicos", "Lenguaje claro sin tecnicismos", "Validación de disponibilidad para VT", "Confirmación de solución y encuesta"],
  },
};

export function CallsAreaShell({
  salesSection,
  atcRows,
}: {
  salesSection: ReactNode;
  atcRows: readonly { call: AtcCall; advisorName: string; score: number }[];
}) {
  const [area, setArea] = useState<CallAreaId>("ventas");

  const atcTotal = atcRows.length;
  const atcResolved = atcRows.filter((r) => r.call.outcome === "resolved").length;
  const atcAvg = atcTotal === 0 ? 0 : Math.round(atcRows.reduce((s, r) => s + r.score, 0) / atcTotal);
  const atcAvgHostility =
    atcTotal === 0
      ? "—"
      : (atcRows.reduce((s, r) => s + r.call.hostilityReached, 0) / atcTotal).toFixed(1);

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-wrap items-center gap-xs" role="tablist" aria-label="Áreas de análisis de llamadas">
        {AREAS.map((item) => {
          const active = area === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setArea(item.id)}
              className={cn(
                "inline-flex items-center gap-xs rounded-pill border px-md py-xs text-meta font-medium transition-colors",
                active
                  ? "border-orange bg-orange text-white"
                  : "border-line bg-surface text-ink-muted hover:text-ink",
              )}
            >
              <span>{item.label}</span>
              {item.status === "prepared" ? (
                <span className={cn("text-micro", active ? "text-white/80" : "text-ink-muted")}>· Próximamente</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {area === "ventas" ? salesSection : null}

      {area === "atc" ? (
        <div className="flex flex-col gap-xl">
          <section aria-label="Resumen ATC" className="grid grid-cols-4 gap-md max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
            <StatCard label="Llamadas ATC (muestra)" value={`${atcTotal}`} detail={ATC_RUBRIC_NAME} />
            <StatCard
              label="Resueltas + encuesta"
              value={`${atcResolved} de ${atcTotal}`}
              detail={`${Math.round((atcResolved / Math.max(1, atcTotal)) * 100)}% con cierre completo`}
            />
            <StatCard emphasis="hero" label="Puntaje promedio ATC" value={`${atcAvg}/100`} detail="Misma pauta que Simulador ATC" />
            <StatCard label="Hostilidad promedio" value={`Nivel ${atcAvgHostility}`} detail="Escala progresiva 1 a 5" />
          </section>

          <Notice tone="info">
            Evaluadas con la <strong>Pauta de Calidad ATC</strong> observable en llamada (saludo &lt; 4 s, empatía, lenguaje, esperas ≤ 60 s, sondeo, validación, protocolo/speech y cierre con encuesta).{" "}
            <ButtonLink href="/entrenador-atc" variant="ghost" size="sm">
              Ir al Simulador ATC
            </ButtonLink>
          </Notice>

          <Card
            flush
            eyebrow="Muestra simulada ATC"
            title="Llamadas de Atención al Cliente recientes"
            description="Haz clic en una llamada ATC para revisar su transcripción, evidencia textual y puntaje por criterio."
          >
            <AtcCallsTable rows={atcRows} />
          </Card>
        </div>
      ) : null}

      {area !== "ventas" && area !== "atc" ? (
        <Card
          eyebrow={PREPARED_INFO[area].eyebrow}
          title={PREPARED_INFO[area].title}
          action={<Badge tone="note">En preparación</Badge>}
        >
          <p className="text-body text-ink-muted">{PREPARED_INFO[area].description}</p>
          <div className="flex flex-wrap gap-xs pt-xs">
            {PREPARED_INFO[area].criteria.map((c) => (
              <Badge key={c} tone="neutral">
                {c}
              </Badge>
            ))}
          </div>
          <Notice tone="note" className="mt-sm">
            Esta vista ya está habilitada en la estructura de conocimiento (`conocimiento/{area}/`). Cuando se carguen la pauta de calidad y las llamadas del área, aparecerán aquí automáticamente.
          </Notice>
        </Card>
      ) : null}
    </div>
  );
}
