"use client";

import { Copy, Eye, GitBranch, Pencil, Plus, Power, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import {
  ACADEMY_LABEL_BY_ID,
  AVAILABLE_PROTOCOLS,
  AVAILABLE_RUBRICS,
  DIFFICULTY_LABELS,
  HOSTILITY_BEHAVIOR_LABELS,
  SCENARIO_ACADEMIES,
  STATUS_LABELS,
  validateScenarioInput,
  type AdminScenario,
  type AdminScenarioInput,
  type HostilityBehavior,
  type HostilityLevel,
  type ScenarioAcademyId,
  type ScenarioDifficulty,
  type ScenarioStatus,
} from "@/lib/domain/admin-scenarios";
import type { AiPersona } from "@/lib/domain/ai-personas";
import { cn } from "@/lib/utils";

const EMPTY_FORM: AdminScenarioInput = {
  name: "",
  academy: "atc",
  category: "",
  managementType: "",
  objective: "",
  expectedOutcome: "",
  difficulty: "intermedio",
  initialHostility: 2,
  maxHostility: 5,
  hostilityBehavior: "escalates",
  protocolIds: ["proto-validacion"],
  rubricIds: ["rub-saludo", "rub-empatia", "rub-cierre"],
  linkedPersonaIds: [],
  status: "activo",
};

const HOSTILITY_OPTIONS: readonly HostilityLevel[] = [1, 2, 3, 4, 5, 6, 7];

function toggleItem(list: readonly string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function ScenarioManager({
  initialScenarios,
  availablePersonas = [],
}: {
  initialScenarios: AdminScenario[];
  availablePersonas?: AiPersona[];
}) {
  const [scenarios, setScenarios] = useState<AdminScenario[]>(initialScenarios);
  const [academyFilter, setAcademyFilter] = useState<ScenarioAcademyId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ScenarioStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AdminScenarioInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewScenario, setPreviewScenario] = useState<AdminScenario | null>(null);

  const activeCount = scenarios.filter((s) => s.status === "activo").length;
  const inactiveCount = scenarios.length - activeCount;

  const personaById = useMemo(() => {
    const map = new Map<string, AiPersona>();
    for (const p of availablePersonas) map.set(p.id, p);
    return map;
  }, [availablePersonas]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scenarios.filter((item) => {
      if (academyFilter !== "all" && item.academy !== academyFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q !== "") {
        const hay = `${item.name} ${item.category} ${item.managementType} ${item.objective}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scenarios, academyFilter, statusFilter, query]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(scenario: AdminScenario) {
    setEditingId(scenario.id);
    setForm({
      name: scenario.name,
      academy: scenario.academy,
      category: scenario.category,
      managementType: scenario.managementType,
      objective: scenario.objective,
      expectedOutcome: scenario.expectedOutcome,
      difficulty: scenario.difficulty,
      initialHostility: scenario.initialHostility,
      maxHostility: scenario.maxHostility,
      hostilityBehavior: scenario.hostilityBehavior,
      protocolIds: scenario.protocolIds,
      rubricIds: scenario.rubricIds,
      linkedPersonaIds: scenario.linkedPersonaIds,
      status: scenario.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setFormError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const check = validateScenarioInput(form);
    if (!check.ok) {
      setFormError(check.message);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const url = editingId === null ? "/api/admin/scenarios" : `/api/admin/scenarios/${editingId}`;
      const method = editingId === null ? "POST" : "PATCH";
      const body = editingId === null ? check.data : { action: "update", data: check.data };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { scenario?: AdminScenario; error?: string };
      if (!res.ok || json.scenario === undefined) {
        setFormError(json.error ?? "No se pudo guardar el escenario.");
        return;
      }
      const saved = json.scenario;
      setScenarios((prev) =>
        editingId === null ? [saved, ...prev] : prev.map((item) => (item.id === saved.id ? saved : item)),
      );
      setFeedback(
        editingId === null
          ? `Escenario "${saved.name}" construido en ${ACADEMY_LABEL_BY_ID[saved.academy]}.`
          : `Escenario "${saved.name}" actualizado.`,
      );
      closeForm();
    } catch {
      setFormError("Error de red al guardar el escenario.");
    } finally {
      setSaving(false);
    }
  }

  async function runRowAction(id: string, action: "toggle-status" | "duplicate" | "version") {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/scenarios/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as { scenario?: AdminScenario; error?: string };
      if (!res.ok || json.scenario === undefined) {
        setFeedback(json.error ?? "No se pudo completar la acción.");
        return;
      }
      const next = json.scenario;
      if (action === "toggle-status") {
        setScenarios((prev) => prev.map((item) => (item.id === next.id ? next : item)));
        setFeedback(`Escenario "${next.name}" marcado como ${STATUS_LABELS[next.status]}.`);
      } else {
        setScenarios((prev) => [next, ...prev]);
        setFeedback(
          action === "duplicate"
            ? `Escenario duplicado: "${next.name}".`
            : `Nueva versión v${next.version} creada para "${next.name}".`,
        );
      }
    } catch {
      setFeedback("Error de red al ejecutar la acción.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-xl">
      <section aria-label="Resumen de escenarios" className="grid grid-cols-4 gap-md max-[960px]:grid-cols-2 max-[600px]:grid-cols-1">
        <StatCard emphasis="hero" label="Escenarios totales" value={`${scenarios.length}`} detail="Constructor parametrizado" />
        <StatCard label="Activos" value={`${activeCount}`} detail="Disponibles para simulación" />
        <StatCard label="Inactivos" value={`${inactiveCount}`} detail="Desactivados temporalmente" />
        <StatCard label="Academias preparadas" value={`${SCENARIO_ACADEMIES.length}`} detail="Comercial, ATC y 3 futuras" />
      </section>

      {feedback !== null ? (
        <Notice tone="info" title="Cambio aplicado">
          {feedback}
        </Notice>
      ) : null}

      {previewScenario !== null ? (
        <Card
          eyebrow="Vista previa del escenario (TAREA 8)"
          title={`${previewScenario.name} · v${previewScenario.version}`}
          action={
            <Button variant="ghost" size="sm" onClick={() => setPreviewScenario(null)} icon={<X aria-hidden="true" className="size-4" />}>
              Cerrar vista previa
            </Button>
          }
        >
          <div className="grid grid-cols-2 gap-lg max-[760px]:grid-cols-1">
            <div>
              <p className="text-micro uppercase text-ink-muted">Objetivo</p>
              <p className="mt-2xs text-body text-ink">{previewScenario.objective}</p>
            </div>
            <div>
              <p className="text-micro uppercase text-ink-muted">Resultado esperado</p>
              <p className="mt-2xs text-body text-ink">{previewScenario.expectedOutcome}</p>
            </div>
            <div>
              <p className="text-micro uppercase text-ink-muted">Configuración de hostilidad (1–7)</p>
              <div className="mt-2xs flex flex-wrap items-center gap-xs">
                <Badge tone="orange">Inicial: Nivel {previewScenario.initialHostility}</Badge>
                <Badge tone="failed">Máxima: Nivel {previewScenario.maxHostility}</Badge>
                <Badge tone="info">Comportamiento: {HOSTILITY_BEHAVIOR_LABELS[previewScenario.hostilityBehavior]}</Badge>
              </div>
            </div>
            <div>
              <p className="text-micro uppercase text-ink-muted">Perfiles de cliente (Personas IA)</p>
              <div className="mt-2xs flex flex-wrap gap-xs">
                {previewScenario.linkedPersonaIds.map((pid) => {
                  const p = personaById.get(pid);
                  return (
                    <Badge key={pid} tone="neutral">
                      {p ? `${p.name} (${p.clientType})` : pid}
                    </Badge>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-micro uppercase text-ink-muted">Protocolos asociados</p>
              <div className="mt-2xs flex flex-wrap gap-xs">
                {previewScenario.protocolIds.map((id) => {
                  const label = AVAILABLE_PROTOCOLS.find((p) => p.id === id)?.label ?? id;
                  return (
                    <Badge key={id} tone="note">
                      {label}
                    </Badge>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="text-micro uppercase text-ink-muted">Rúbricas asociadas</p>
              <div className="mt-2xs flex flex-wrap gap-xs">
                {previewScenario.rubricIds.map((id) => {
                  const label = AVAILABLE_RUBRICS.find((r) => r.id === id)?.label ?? id;
                  return (
                    <Badge key={id} tone="ready">
                      {label}
                    </Badge>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {formOpen ? (
        <Card
          eyebrow={editingId === null ? "Constructor de Escenarios · Nuevo" : "Constructor de Escenarios · Edición"}
          title={editingId === null ? "Construir escenario configurable" : `Editando: ${form.name}`}
          action={
            <Button variant="ghost" size="sm" onClick={closeForm} icon={<X aria-hidden="true" className="size-4" />}>
              Cerrar
            </Button>
          }
        >
          <form onSubmit={handleSave} className="flex flex-col gap-lg">
            {/* Sección 1: Información General */}
            <div className="grid grid-cols-2 gap-md max-[760px]:grid-cols-1">
              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Nombre del escenario *</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ej. Consulta de facturación con cargo adicional"
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                />
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Academia *</span>
                <select
                  value={form.academy}
                  onChange={(e) => setForm((f) => ({ ...f, academy: e.target.value as ScenarioAcademyId }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  {SCENARIO_ACADEMIES.map((ac) => (
                    <option key={ac.id} value={ac.id}>
                      {ac.label} {ac.operational ? "(Operativa)" : "(Preparada)"}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Categoría / Tipo de gestión</span>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value, managementType: e.target.value }))}
                  placeholder="Ej. Facturación / Retención / Reclamos"
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                />
              </label>

              <div className="grid grid-cols-2 gap-sm">
                <label className="flex flex-col gap-2xs text-label text-ink">
                  <span>Dificultad *</span>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value as ScenarioDifficulty }))}
                    className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                  >
                    <option value="basico">Básico</option>
                    <option value="intermedio">Intermedio</option>
                    <option value="avanzado">Avanzado</option>
                    <option value="experto">Experto</option>
                  </select>
                </label>

                <label className="flex flex-col gap-2xs text-label text-ink">
                  <span>Estado</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ScenarioStatus }))}
                    className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                  >
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Objetivo del escenario *</span>
                <textarea
                  required
                  rows={2}
                  value={form.objective}
                  onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))}
                  placeholder="Ej. Resolver consulta de facturación."
                  className="rounded-md border border-line-strong bg-white p-sm text-body text-ink"
                />
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Resultado esperado</span>
                <textarea
                  rows={2}
                  value={form.expectedOutcome}
                  onChange={(e) => setForm((f) => ({ ...f, expectedOutcome: e.target.value }))}
                  placeholder="Ej. Cliente comprende el ciclo de facturación y acepta la explicación."
                  className="rounded-md border border-line-strong bg-white p-sm text-body text-ink"
                />
              </label>
            </div>

            {/* Sección 2: Configuración de Hostilidad (1..7) */}
            <div className="grid grid-cols-3 gap-md rounded-md border border-line bg-surface-muted p-md max-[760px]:grid-cols-1">
              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Hostilidad inicial (1–7)</span>
                <select
                  value={form.initialHostility}
                  onChange={(e) => setForm((f) => ({ ...f, initialHostility: Number(e.target.value) as HostilityLevel }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  {HOSTILITY_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Nivel {lvl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Hostilidad máxima (1–7)</span>
                <select
                  value={form.maxHostility}
                  onChange={(e) => setForm((f) => ({ ...f, maxHostility: Number(e.target.value) as HostilityLevel }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  {HOSTILITY_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Nivel {lvl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Comportamiento dinámico</span>
                <select
                  value={form.hostilityBehavior}
                  onChange={(e) => setForm((f) => ({ ...f, hostilityBehavior: e.target.value as HostilityBehavior }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  <option value="escalates">Escala</option>
                  <option value="maintains">Se mantiene</option>
                  <option value="decreases">Disminuye</option>
                </select>
              </label>
            </div>

            {/* Sección 3 y 4: Protocolos y Rúbricas */}
            <div className="grid grid-cols-2 gap-md max-[760px]:grid-cols-1">
              <div className="flex flex-col gap-2xs">
                <span className="text-label text-ink">Protocolos asociados (1..N) *</span>
                <div className="grid grid-cols-1 gap-2xs rounded-md border border-line bg-surface-muted p-sm">
                  {AVAILABLE_PROTOCOLS.map((proto) => (
                    <label key={proto.id} className="inline-flex cursor-pointer items-center gap-xs text-meta text-ink">
                      <input
                        type="checkbox"
                        checked={form.protocolIds.includes(proto.id)}
                        onChange={() => setForm((f) => ({ ...f, protocolIds: toggleItem(f.protocolIds, proto.id) }))}
                        className="size-4 accent-win-orange"
                      />
                      <span>{proto.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2xs">
                <span className="text-label text-ink">Rúbricas asociadas (1..N)</span>
                <div className="grid grid-cols-2 gap-2xs rounded-md border border-line bg-surface-muted p-sm">
                  {AVAILABLE_RUBRICS.map((rub) => (
                    <label key={rub.id} className="inline-flex cursor-pointer items-center gap-xs text-meta text-ink">
                      <input
                        type="checkbox"
                        checked={form.rubricIds.includes(rub.id)}
                        onChange={() => setForm((f) => ({ ...f, rubricIds: toggleItem(f.rubricIds, rub.id) }))}
                        className="size-4 accent-win-orange"
                      />
                      <span>{rub.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Sección 5: Personas IA */}
            <div className="flex flex-col gap-2xs">
              <span className="text-label text-ink">Personas IA asignadas (1..N) *</span>
              <div className="grid grid-cols-3 gap-xs rounded-md border border-line bg-surface-muted p-sm max-[760px]:grid-cols-2 max-[500px]:grid-cols-1">
                {availablePersonas
                  .filter((p) => p.status === "activo")
                  .map((persona) => (
                    <label key={persona.id} className="inline-flex cursor-pointer items-center gap-xs text-meta text-ink">
                      <input
                        type="checkbox"
                        checked={form.linkedPersonaIds.includes(persona.id)}
                        onChange={() =>
                          setForm((f) => ({ ...f, linkedPersonaIds: toggleItem(f.linkedPersonaIds, persona.id) }))
                        }
                        className="size-4 accent-win-orange"
                      />
                      <span>{persona.name}</span>
                    </label>
                  ))}
              </div>
            </div>

            {formError !== null ? <p className="text-meta text-tint-failed-ink">{formError}</p> : null}

            <div className="flex items-center justify-end gap-sm">
              <Button variant="secondary" onClick={closeForm}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Guardando…" : editingId === null ? "Guardar escenario" : "Actualizar escenario"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card
        eyebrow="Constructor parametrizado"
        title={`Escenarios (${filtered.length})`}
        action={
          <div className="flex flex-wrap items-center gap-sm">
            <ButtonLink href="/entrenador" variant="secondary" size="sm">
              Simulador Comercial
            </ButtonLink>
            <ButtonLink href="/entrenador-atc" variant="secondary" size="sm">
              Simulador ATC
            </ButtonLink>
            <Button size="sm" onClick={openCreate} icon={<Plus aria-hidden="true" className="size-4" />}>
              Construir escenario
            </Button>
          </div>
        }
        flush
      >
        <div className="flex flex-wrap items-center justify-between gap-sm border-b border-line px-lg py-md">
          <div className="flex flex-wrap items-center gap-2xs">
            <button
              type="button"
              onClick={() => setAcademyFilter("all")}
              className={cn(
                "rounded-pill px-sm py-2xs text-meta font-medium cursor-pointer",
                academyFilter === "all" ? "bg-win-black text-white" : "bg-surface-muted text-ink-muted hover:text-ink",
              )}
            >
              Todas
            </button>
            {SCENARIO_ACADEMIES.map((ac) => (
              <button
                key={ac.id}
                type="button"
                onClick={() => setAcademyFilter(ac.id)}
                className={cn(
                  "rounded-pill px-sm py-2xs text-meta font-medium cursor-pointer",
                  academyFilter === ac.id ? "bg-win-orange text-white" : "bg-surface-muted text-ink-muted hover:text-ink",
                )}
              >
                {ac.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-sm">
            <select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ScenarioStatus | "all")}
              className="h-(--control-xs) rounded-md border border-line-strong bg-white px-sm text-meta text-ink"
            >
              <option value="all">Todos los estados</option>
              <option value="activo">Activos</option>
              <option value="inactivo">Inactivos</option>
            </select>

            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-sm top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar escenario…"
                className="h-(--control-xs) rounded-md border border-line-strong bg-white pl-xl pr-sm text-meta text-ink"
              />
            </div>
          </div>
        </div>

        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[1020px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Escenario</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Dificultad</th>
                <th className={TABLE.th}>Hostilidad</th>
                <th className={TABLE.th}>Protocolos / Rúbricas</th>
                <th className={TABLE.th}>Estado</th>
                <th className={cn(TABLE.th, "text-right")}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className={cn(TABLE.td, "py-xl text-center text-ink-muted")}>
                    No hay escenarios que coincidan con el filtro actual. Puedes construir uno nuevo con el botón superior.
                  </td>
                </tr>
              ) : (
                filtered.map((scenario) => {
                  const busy = busyId === scenario.id;
                  return (
                    <tr key={scenario.id} className={TABLE.row}>
                      <td className={TABLE.td}>
                        <div className="flex flex-col gap-3xs">
                          <div className="flex flex-wrap items-center gap-xs">
                            <span className="font-medium text-ink">{scenario.name}</span>
                            <Badge tone="note">v{scenario.version}</Badge>
                            {scenario.linkedPersonaIds.length > 0 ? (
                              <Badge tone="info">{scenario.linkedPersonaIds.length} Personas IA</Badge>
                            ) : null}
                          </div>
                          <span className="text-meta text-ink-muted line-clamp-1">{scenario.objective}</span>
                        </div>
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={scenario.academy === "comercial" || scenario.academy === "atc" ? "info" : "neutral"}>
                          {ACADEMY_LABEL_BY_ID[scenario.academy]}
                        </Badge>
                      </td>
                      <td className={TABLE.td}>
                        <Badge
                          tone={
                            scenario.difficulty === "experto"
                              ? "failed"
                              : scenario.difficulty === "avanzado"
                                ? "orange"
                                : scenario.difficulty === "intermedio"
                                  ? "progress"
                                  : "ready"
                          }
                        >
                          {DIFFICULTY_LABELS[scenario.difficulty]}
                        </Badge>
                      </td>
                      <td className={cn(TABLE.td, "text-meta text-ink")}>
                        {scenario.initialHostility} → {scenario.maxHostility} ({HOSTILITY_BEHAVIOR_LABELS[scenario.hostilityBehavior]})
                      </td>
                      <td className={cn(TABLE.td, "text-meta text-ink-muted")}>
                        {scenario.protocolIds.length} prot. · {scenario.rubricIds.length} rúb.
                      </td>
                      <td className={TABLE.td}>
                        <Badge tone={scenario.status === "activo" ? "ready" : "failed"}>
                          {STATUS_LABELS[scenario.status]}
                        </Badge>
                      </td>
                      <td className={cn(TABLE.td, "text-right")}>
                        <div className="inline-flex items-center justify-end gap-2xs">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setPreviewScenario(scenario)}
                            icon={<Eye aria-hidden="true" className="size-3.5" />}
                          >
                            Vista previa
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => openEdit(scenario)}
                            icon={<Pencil aria-hidden="true" className="size-3.5" />}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => void runRowAction(scenario.id, "duplicate")}
                            icon={<Copy aria-hidden="true" className="size-3.5" />}
                          >
                            Duplicar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => void runRowAction(scenario.id, "version")}
                            icon={<GitBranch aria-hidden="true" className="size-3.5" />}
                          >
                            Versionar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                              if (
                                scenario.status === "activo" &&
                                !window.confirm(
                                  `¿Deseas desactivar el escenario "${scenario.name}"? Dejará de estar disponible para nuevas prácticas hasta que vuelvas a activarlo.`,
                                )
                              ) {
                                return;
                              }
                              void runRowAction(scenario.id, "toggle-status");
                            }}
                            icon={<Power aria-hidden="true" className="size-3.5" />}
                          >
                            {scenario.status === "activo" ? "Desactivar" : "Activar"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
