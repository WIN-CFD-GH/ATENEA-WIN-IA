"use client";

import { Copy, Eye, GitBranch, Pencil, Plus, Power, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABEL_BY_ID, SCENARIO_ACADEMIES, type AdminScenario, type ScenarioAcademyId } from "@/lib/domain/admin-scenarios";
import {
  HOSTILITY_LABEL_BY_LEVEL,
  KNOWLEDGE_LABELS,
  PERSONA_HOSTILITY_SCALE,
  PERSONA_STATUS_LABELS,
  URGENCY_LABELS,
  toAdvisorPersonaView,
  validateAiPersonaInput,
  type AiPersona,
  type AiPersonaInput,
  type PersonaHostilityLevel,
  type PersonaKnowledgeLevel,
  type PersonaStatus,
  type PersonaUrgency,
} from "@/lib/domain/ai-personas";
import { cn } from "@/lib/utils";

const EMPTY_FORM: AiPersonaInput = {
  name: "",
  academy: "comercial",
  clientType: "",
  hostilityLevel: 3,
  personality: "",
  knowledgeLevel: "intermedio",
  urgency: "media",
  objective: "",
  behavior: "",
  frequentPhrases: [],
  status: "activo",
};

export function PersonaManager({
  initialPersonas,
  scenarios,
}: {
  initialPersonas: AiPersona[];
  scenarios: AdminScenario[];
}) {
  const [personas, setPersonas] = useState<AiPersona[]>(initialPersonas);
  const [academyFilter, setAcademyFilter] = useState<ScenarioAcademyId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PersonaStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AiPersonaInput>(EMPTY_FORM);
  const [phrasesText, setPhrasesText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewPersona, setPreviewPersona] = useState<AiPersona | null>(null);

  const activeCount = personas.filter((p) => p.status === "activo").length;
  const commercialCount = personas.filter((p) => p.academy === "comercial").length;
  const atcCount = personas.filter((p) => p.academy === "atc").length;

  const scenariosByPersonaId = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const sc of scenarios) {
      for (const pid of sc.linkedPersonaIds ?? []) {
        const list = map.get(pid) ?? [];
        list.push(sc.name);
        map.set(pid, list);
      }
    }
    return map;
  }, [scenarios]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return personas.filter((item) => {
      if (academyFilter !== "all" && item.academy !== academyFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q !== "") {
        const hay = `${item.name} ${item.clientType} ${item.personality} ${item.objective}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [personas, academyFilter, statusFilter, query]);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPhrasesText("");
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(persona: AiPersona) {
    setEditingId(persona.id);
    setForm({
      name: persona.name,
      academy: persona.academy,
      clientType: persona.clientType,
      hostilityLevel: persona.hostilityLevel,
      personality: persona.personality,
      knowledgeLevel: persona.knowledgeLevel,
      urgency: persona.urgency,
      objective: persona.objective,
      behavior: persona.behavior,
      frequentPhrases: persona.frequentPhrases,
      status: persona.status,
    });
    setPhrasesText(persona.frequentPhrases.join("\n"));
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
    const payload: AiPersonaInput = {
      ...form,
      frequentPhrases: phrasesText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    };
    const check = validateAiPersonaInput(payload);
    if (!check.ok) {
      setFormError(check.message);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const url = editingId === null ? "/api/admin/personas" : `/api/admin/personas/${editingId}`;
      const method = editingId === null ? "POST" : "PATCH";
      const body = editingId === null ? check.data : { action: "update", data: check.data };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { persona?: AiPersona; error?: string };
      if (!res.ok || json.persona === undefined) {
        setFormError(json.error ?? "No se pudo guardar la Persona IA.");
        return;
      }
      const saved = json.persona;
      setPersonas((prev) =>
        editingId === null ? [saved, ...prev] : prev.map((item) => (item.id === saved.id ? saved : item)),
      );
      setFeedback(
        editingId === null
          ? `Persona IA "${saved.name}" creada en ${ACADEMY_LABEL_BY_ID[saved.academy]}.`
          : `Persona IA "${saved.name}" actualizada.`,
      );
      closeForm();
    } catch {
      setFormError("Error de red al guardar la Persona IA.");
    } finally {
      setSaving(false);
    }
  }

  async function runRowAction(id: string, action: "toggle-status" | "duplicate" | "version") {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/personas/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as { persona?: AiPersona; error?: string };
      if (!res.ok || json.persona === undefined) {
        setFeedback(json.error ?? "No se pudo completar la acción.");
        return;
      }
      const next = json.persona;
      if (action === "toggle-status") {
        setPersonas((prev) => prev.map((item) => (item.id === next.id ? next : item)));
        setFeedback(`Persona IA "${next.name}" marcada como ${PERSONA_STATUS_LABELS[next.status]}.`);
      } else {
        setPersonas((prev) => [next, ...prev]);
        setFeedback(
          action === "duplicate"
            ? `Persona IA duplicada: "${next.name}".`
            : `Nueva versión v${next.version} creada para "${next.name}".`,
        );
      }
    } catch {
      setFeedback("Error de red al ejecutar la acción.");
    } finally {
      setBusyId(null);
    }
  }

  const hostilityBadgeTone = (level: PersonaHostilityLevel) =>
    PERSONA_HOSTILITY_SCALE.find((s) => s.level === level)?.tone ?? "neutral";

  return (
    <div className="flex flex-col gap-xl">
      <section aria-label="Resumen de Personas IA" className="grid grid-cols-4 gap-md max-[960px]:grid-cols-2 max-[600px]:grid-cols-1">
        <StatCard emphasis="hero" label="Personas IA totales" value={`${personas.length}`} detail={`${activeCount} activas`} />
        <StatCard label="Comercial" value={`${commercialCount}`} detail="6 perfiles base + custom" />
        <StatCard label="ATC" value={`${atcCount}`} detail="6 perfiles base + custom" />
        <StatCard label="Escala de hostilidad" value="1 – 7" detail="Muy colaborativo → Crítico" />
      </section>

      <Card eyebrow="Escala oficial" title="Niveles de Hostilidad (1–7)">
        <div className="flex flex-wrap items-center gap-xs">
          {PERSONA_HOSTILITY_SCALE.map((lvl) => (
            <Badge key={lvl.level} tone={lvl.tone}>
              Nivel {lvl.level}: {lvl.label}
            </Badge>
          ))}
        </div>
      </Card>

      {feedback !== null ? (
        <Notice tone="info" title="Cambio aplicado">
          {feedback}
        </Notice>
      ) : null}

      {previewPersona !== null ? (
        <Card
          eyebrow="Simulación Vista Asesor (TAREA 8)"
          title={`Qué ve el asesor para: ${previewPersona.name}`}
          action={
            <Button variant="ghost" size="sm" onClick={() => setPreviewPersona(null)} icon={<X aria-hidden="true" className="size-4" />}>
              Cerrar vista previa
            </Button>
          }
        >
          {(() => {
            const safe = toAdvisorPersonaView(previewPersona);
            return (
              <div className="grid grid-cols-3 gap-md max-[760px]:grid-cols-1">
                <div>
                  <p className="text-micro uppercase text-ink-muted">Nombre del cliente</p>
                  <p className="text-body font-medium text-ink">{safe.name}</p>
                </div>
                <div>
                  <p className="text-micro uppercase text-ink-muted">Contexto</p>
                  <p className="text-body text-ink">{safe.context}</p>
                </div>
                <div>
                  <p className="text-micro uppercase text-ink-muted">Objetivo de la llamada</p>
                  <p className="text-body text-ink">{safe.objective}</p>
                </div>
              </div>
            );
          })()}
        </Card>
      ) : null}

      {formOpen ? (
        <Card
          eyebrow={editingId === null ? "Nueva Persona IA" : "Editar Persona IA"}
          title={editingId === null ? "Crear perfil dinámico" : `Editando: ${form.name}`}
          action={
            <Button variant="ghost" size="sm" onClick={closeForm} icon={<X aria-hidden="true" className="size-4" />}>
              Cerrar
            </Button>
          }
        >
          <form onSubmit={handleSave} className="grid grid-cols-2 gap-md max-[760px]:grid-cols-1">
            <label className="flex flex-col gap-2xs text-label text-ink">
              <span>Nombre</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ej. Cliente Escéptico de Fibra"
                className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
              />
            </label>

            <label className="flex flex-col gap-2xs text-label text-ink">
              <span>Academia</span>
              <select
                value={form.academy}
                onChange={(e) => setForm((f) => ({ ...f, academy: e.target.value as ScenarioAcademyId }))}
                className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
              >
                {SCENARIO_ACADEMIES.map((ac) => (
                  <option key={ac.id} value={ac.id}>
                    {ac.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2xs text-label text-ink">
              <span>Tipo de cliente</span>
              <input
                type="text"
                required
                value={form.clientType}
                onChange={(e) => setForm((f) => ({ ...f, clientType: e.target.value }))}
                placeholder="Ej. Titular residencial con reclamo de cobro"
                className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
              />
            </label>

            <div className="grid grid-cols-3 gap-sm max-[540px]:grid-cols-1">
              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Hostilidad (1–7)</span>
                <select
                  value={form.hostilityLevel}
                  onChange={(e) => setForm((f) => ({ ...f, hostilityLevel: Number(e.target.value) as PersonaHostilityLevel }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  {PERSONA_HOSTILITY_SCALE.map((lvl) => (
                    <option key={lvl.level} value={lvl.level}>
                      {lvl.level} · {lvl.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Conocimiento</span>
                <select
                  value={form.knowledgeLevel}
                  onChange={(e) => setForm((f) => ({ ...f, knowledgeLevel: e.target.value as PersonaKnowledgeLevel }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  <option value="basico">Básico</option>
                  <option value="intermedio">Intermedio</option>
                  <option value="alto">Alto</option>
                </select>
              </label>

              <label className="flex flex-col gap-2xs text-label text-ink">
                <span>Urgencia</span>
                <select
                  value={form.urgency}
                  onChange={(e) => setForm((f) => ({ ...f, urgency: e.target.value as PersonaUrgency }))}
                  className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                  <option value="critica">Crítica</option>
                </select>
              </label>
            </div>

            <label className="col-span-2 flex flex-col gap-2xs text-label text-ink max-[760px]:col-span-1">
              <span>Personalidad</span>
              <input
                type="text"
                required
                value={form.personality}
                onChange={(e) => setForm((f) => ({ ...f, personality: e.target.value }))}
                placeholder="Ej. Directo, impaciente, exige claridad en plazos"
                className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
              />
            </label>

            <label className="col-span-2 flex flex-col gap-2xs text-label text-ink max-[760px]:col-span-1">
              <span>Objetivo</span>
              <textarea
                required
                rows={2}
                value={form.objective}
                onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))}
                className="rounded-md border border-line-strong bg-white p-sm text-body text-ink"
              />
            </label>

            <label className="col-span-2 flex flex-col gap-2xs text-label text-ink max-[760px]:col-span-1">
              <span>Comportamiento (interno — oculto al asesor)</span>
              <textarea
                required
                rows={2}
                value={form.behavior}
                onChange={(e) => setForm((f) => ({ ...f, behavior: e.target.value }))}
                className="rounded-md border border-line-strong bg-white p-sm text-body text-ink"
              />
            </label>

            <label className="col-span-2 flex flex-col gap-2xs text-label text-ink max-[760px]:col-span-1">
              <span>Frases frecuentes (una por línea)</span>
              <textarea
                rows={3}
                value={phrasesText}
                onChange={(e) => setPhrasesText(e.target.value)}
                placeholder={"¿Por qué me cobraron de más?\nQuiero una solución hoy mismo."}
                className="rounded-md border border-line-strong bg-white p-sm text-body text-ink"
              />
            </label>

            <label className="flex flex-col gap-2xs text-label text-ink">
              <span>Estado</span>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as PersonaStatus }))}
                className="h-(--control-sm) rounded-md border border-line-strong bg-white px-sm text-body text-ink"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </label>

            <div className="flex items-end justify-end gap-sm">
              <Button variant="secondary" onClick={closeForm}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Guardando…" : editingId === null ? "Crear Persona IA" : "Guardar cambios"}
              </Button>
            </div>

            {formError !== null ? (
              <p className="col-span-2 text-meta text-tint-failed-ink max-[760px]:col-span-1">{formError}</p>
            ) : null}
          </form>
        </Card>
      ) : null}

      <Card
        eyebrow="Catálogo dinámico"
        title={`Personas IA (${filtered.length})`}
        action={
          <Button size="sm" onClick={openCreate} icon={<Plus aria-hidden="true" className="size-4" />}>
            Nueva Persona IA
          </Button>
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
              onChange={(e) => setStatusFilter(e.target.value as PersonaStatus | "all")}
              className="h-(--control-xs) rounded-md border border-line-strong bg-white px-sm text-meta text-ink"
            >
              <option value="all">Todos los estados</option>
              <option value="activo">Activas</option>
              <option value="inactivo">Inactivas</option>
            </select>

            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-sm top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar persona…"
                className="h-(--control-xs) rounded-md border border-line-strong bg-white pl-xl pr-sm text-meta text-ink"
              />
            </div>
          </div>
        </div>

        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[980px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Persona IA</th>
                <th className={TABLE.th}>Academia</th>
                <th className={TABLE.th}>Hostilidad</th>
                <th className={TABLE.th}>Conoc. / Urgencia</th>
                <th className={TABLE.th}>Escenarios asociados</th>
                <th className={TABLE.th}>Estado</th>
                <th className={cn(TABLE.th, "text-right")}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((persona) => {
                const busy = busyId === persona.id;
                const linked = scenariosByPersonaId.get(persona.id) ?? [];
                return (
                  <tr key={persona.id} className={TABLE.row}>
                    <td className={TABLE.td}>
                      <div className="flex flex-col gap-3xs">
                        <div className="flex items-center gap-xs">
                          <span className="font-medium text-ink">{persona.name}</span>
                          <Badge tone="note">v{persona.version}</Badge>
                        </div>
                        <span className="text-meta text-ink-muted line-clamp-1">{persona.clientType}</span>
                      </div>
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone={persona.academy === "comercial" || persona.academy === "atc" ? "info" : "neutral"}>
                        {ACADEMY_LABEL_BY_ID[persona.academy]}
                      </Badge>
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone={hostilityBadgeTone(persona.hostilityLevel)}>
                        {HOSTILITY_LABEL_BY_LEVEL[persona.hostilityLevel]}
                      </Badge>
                    </td>
                    <td className={cn(TABLE.td, "text-meta text-ink-muted")}>
                      {KNOWLEDGE_LABELS[persona.knowledgeLevel]} · {URGENCY_LABELS[persona.urgency]}
                    </td>
                    <td className={cn(TABLE.td, "text-meta text-ink-muted")}>
                      {linked.length === 0 ? "Sin asignar" : linked.slice(0, 2).join(", ") + (linked.length > 2 ? ` (+${linked.length - 2})` : "")}
                    </td>
                    <td className={TABLE.td}>
                      <Badge tone={persona.status === "activo" ? "ready" : "failed"}>
                        {PERSONA_STATUS_LABELS[persona.status]}
                      </Badge>
                    </td>
                    <td className={cn(TABLE.td, "text-right")}>
                      <div className="inline-flex items-center justify-end gap-2xs">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPreviewPersona(persona)}
                          title="Vista previa segura del asesor"
                          icon={<Eye aria-hidden="true" className="size-3.5" />}
                        >
                          Asesor
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => openEdit(persona)}
                          icon={<Pencil aria-hidden="true" className="size-3.5" />}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => void runRowAction(persona.id, "duplicate")}
                          icon={<Copy aria-hidden="true" className="size-3.5" />}
                        >
                          Duplicar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => void runRowAction(persona.id, "version")}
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
                              persona.status === "activo" &&
                              !window.confirm(
                                `¿Deseas desactivar la persona IA "${persona.name}"? Dejará de estar disponible para nuevas prácticas hasta que vuelvas a activarla.`,
                              )
                            ) {
                              return;
                            }
                            void runRowAction(persona.id, "toggle-status");
                          }}
                          icon={<Power aria-hidden="true" className="size-3.5" />}
                        >
                          {persona.status === "activo" ? "Desactivar" : "Activar"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
