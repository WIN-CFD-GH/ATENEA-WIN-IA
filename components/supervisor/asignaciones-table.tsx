"use client";

import { ArrowRight, Check, ClipboardCheck, Copy, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { ScorePill } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TABLE } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type AssignmentRow = {
  advisorId: string;
  advisorName: string;
  avg: number;
  criterionId: string;
  criterionLabel: string;
  personaId: string;
  personaName: string;
};

export function AsignacionesTable({ rows }: { rows: readonly AssignmentRow[] }) {
  const [query, setQuery] = useState("");
  const [selectedCriterion, setSelectedCriterion] = useState<string>("all");
  const [copied, setCopied] = useState(false);

  const criteriaOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of rows) {
      map.set(row.criterionId, row.criterionLabel);
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (selectedCriterion !== "all" && row.criterionId !== selectedCriterion) {
        return false;
      }
      if (!q) return true;
      return (
        row.advisorName.toLowerCase().includes(q) ||
        row.criterionLabel.toLowerCase().includes(q) ||
        row.personaName.toLowerCase().includes(q)
      );
    });
  }, [rows, query, selectedCriterion]);

  return (
    <Card
      eyebrow="Plan de entrenamiento"
      title={`Prácticas asignadas al equipo (${filtered.length})`}
      action={<ClipboardCheck aria-hidden="true" className="size-5 text-win-orange-deep" />}
      flush
    >
      <div className="flex flex-wrap items-center gap-sm border-b border-line px-lg py-md">
        <div className="relative min-w-[220px] flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-sm top-1/2 size-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por asesor, criterio o escenario..."
            aria-label="Buscar asignaciones"
            className="h-(--control-sm) w-full rounded-[var(--radius-field)] border border-line-strong bg-white pl-9 pr-8 text-meta text-ink placeholder:text-ink-muted focus:border-win-orange focus:outline-none focus:shadow-[var(--focus-ring)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2xs top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-3xs text-ink-muted hover:text-ink"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </div>

        <select
          value={selectedCriterion}
          onChange={(e) => setSelectedCriterion(e.target.value)}
          aria-label="Filtrar por criterio"
          className="h-(--control-sm) rounded-[var(--radius-field)] border border-line-strong bg-white px-sm text-meta text-ink focus:border-win-orange focus:outline-none focus:shadow-[var(--focus-ring)]"
        >
          <option value="all">Todos los criterios</option>
          {criteriaOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={() => {
            const summary = filtered
              .map(
                (r) =>
                  `• ${r.advisorName} (${r.avg}/100) — Reforzar: ${r.criterionLabel} → Escenario: ${r.personaName}`,
              )
              .join("\n");
            void navigator.clipboard?.writeText(summary).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            });
          }}
          className="inline-flex h-(--control-sm) cursor-pointer items-center gap-2xs rounded-[var(--radius-field)] border border-line-strong bg-white px-md text-meta font-medium text-ink transition-colors hover:border-win-orange hover:text-win-orange-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-4 text-win-orange" />
          ) : (
            <Copy aria-hidden="true" className="size-4 text-ink-muted" />
          )}
          <span>{copied ? "Copiado" : "Copiar resumen"}</span>
        </button>
      </div>

      <div className={TABLE.wrap}>
        <table className={cn(TABLE.table, "min-w-[640px]")}>
          <thead>
            <tr className={TABLE.headRow}>
              <th className={TABLE.th}>Asesor</th>
              <th className={cn(TABLE.th, TABLE.num)}>Promedio actual</th>
              <th className={TABLE.th}>Criterio a reforzar</th>
              <th className={TABLE.th}>Escenario asignado</th>
              <th className={TABLE.th}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr className={TABLE.row}>
                <td colSpan={5} className={cn(TABLE.td, "py-xl text-center text-meta text-ink-muted")}>
                  No se encontraron asignaciones con los filtros aplicados.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.advisorId} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{row.advisorName}</td>
                  <td className={cn(TABLE.td, TABLE.num)}>
                    <ScorePill score={row.avg} />
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone="orange">{row.criterionLabel}</Badge>
                  </td>
                  <td className={TABLE.td}>{row.personaName}</td>
                  <td className={TABLE.td}>
                    <ButtonLink
                      href={`/entrenador/sesion/${row.personaId}`}
                      variant="secondary"
                      size="sm"
                      icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
                    >
                      Abrir escenario
                    </ButtonLink>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
