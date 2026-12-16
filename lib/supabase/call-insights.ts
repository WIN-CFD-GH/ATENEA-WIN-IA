import "server-only";

import { ATC_RUBRIC, type AtcCriterionId } from "@/lib/domain/atc-rubric";
import type { LossReason, ObjectionKind } from "@/lib/domain/calls";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";

export type AtcScenarioVolumeRow = {
  id: string;
  label: string;
  count: number;
};

export type AtcEscalationTriggerRow = {
  trigger: string;
  count: number;
  share: number;
};

export type AtcProtocolComplianceRow = {
  criterionId: AtcCriterionId;
  rule: string;
  compliance: number;
  note: string;
};

export type AtcTopPatternRow = {
  metric: string;
  top: string;
  rest: string;
  insight: string;
};

export type AtcHostilityBucket = {
  level: number;
  label: string;
  count: number;
  share: number;
};

export type AtcScenarioLearning = {
  scenarioId: string;
  scenarioTitle: string;
  callCount: number;
  avgHostility: number;
  maxHostility: number;
  avgScore: number;
  commonTriggers: string[];
  sampleSituation: string;
};

export type RealAtcInsights = {
  totalCalls: number;
  periodLabel: string;
  avgScore: number;
  avgHostility: number;
  resolvedRate: number;
  avgDurationSec: number;
  scenarioVolume: AtcScenarioVolumeRow[];
  escalationTriggers: AtcEscalationTriggerRow[];
  protocolCompliance: AtcProtocolComplianceRow[];
  topPatterns: AtcTopPatternRow[];
  hostilityDistribution: AtcHostilityBucket[];
  scenarioLearnings: AtcScenarioLearning[];
};

export type RealSalesInsights = {
  totalCalls: number;
  periodLabel: string;
  totalLost: number;
  lossReasons: { reason: LossReason; count: number }[];
  lossMoments: { phase: string; window: string; share: number }[];
  objections: { kind: ObjectionKind; share: number; conversionWhenRaised: number }[];
  topPatterns: {
    metric: string;
    top: number;
    rest: number;
    format: "ratio" | "number" | "percent" | "seconds";
    insight: string;
  }[];
  typificationOverall: number | null;
};

export type CallInsightsData = {
  source: "supabase" | "unconfigured" | "error";
  errorMessage?: string;
  atc: RealAtcInsights;
  sales: RealSalesInsights;
};

type CallDbRow = {
  id: string;
  rubric_type: "comercial" | "atc";
  advisor_id: string;
  customer_name: string;
  scenario_id: string | null;
  scenario_title: string | null;
  duration_sec: number;
  hostility_reached: number | null;
  outcome: string;
  summary: string;
  scores: Record<string, unknown> | null;
  overall_score: number | null;
  analyzed_at: string;
  insights: Record<string, unknown> | null;
};

const HOSTILITY_LABELS: Record<number, string> = {
  1: "Nivel 1 · Tranquilo",
  2: "Nivel 2 · Inquieto",
  3: "Nivel 3 · Molesto",
  4: "Nivel 4 · Alterado",
  5: "Nivel 5 · Crítico",
};

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function asNumber(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function emptyAtc(): RealAtcInsights {
  return {
    totalCalls: 0,
    periodLabel: "Sin llamadas reales de ATC registradas",
    avgScore: 0,
    avgHostility: 0,
    resolvedRate: 0,
    avgDurationSec: 0,
    scenarioVolume: [],
    escalationTriggers: [],
    protocolCompliance: [],
    topPatterns: [],
    hostilityDistribution: [],
    scenarioLearnings: [],
  };
}

function emptySales(): RealSalesInsights {
  return {
    totalCalls: 0,
    periodLabel: "Sin llamadas reales de Ventas registradas",
    totalLost: 0,
    lossReasons: [],
    lossMoments: [],
    objections: [],
    topPatterns: [],
    typificationOverall: null,
  };
}

function buildAtcInsights(rows: CallDbRow[]): RealAtcInsights {
  const total = rows.length;
  if (total === 0) return emptyAtc();

  const scoresSum = rows.reduce((acc, r) => acc + asNumber(r.overall_score, 0), 0);
  const hostilityRows = rows.filter((r) => typeof r.hostility_reached === "number" && r.hostility_reached > 0);
  const avgHostility =
    hostilityRows.length > 0
      ? hostilityRows.reduce((acc, r) => acc + (r.hostility_reached ?? 0), 0) / hostilityRows.length
      : 0;
  const resolvedCount = rows.filter((r) => r.outcome === "resolved").length;
  const avgDurationSec = rows.reduce((acc, r) => acc + asNumber(r.duration_sec, 0), 0) / total;

  // Scenario volume + scenario learnings
  const scenarioMap = new Map<
    string,
    {
      id: string;
      label: string;
      rows: CallDbRow[];
      triggerCounts: Map<string, number>;
    }
  >();

  for (const r of rows) {
    const label = (r.scenario_title || r.scenario_id || "Otro").trim();
    const id = (r.scenario_id || label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "otro").trim();
    if (!scenarioMap.has(id)) {
      scenarioMap.set(id, { id, label, rows: [], triggerCounts: new Map() });
    }
    const bucket = scenarioMap.get(id)!;
    bucket.rows.push(r);
    const triggers = asStringArray(r.insights?.escalationTriggers);
    for (const t of triggers) {
      bucket.triggerCounts.set(t, (bucket.triggerCounts.get(t) ?? 0) + 1);
    }
  }

  const scenarioVolume: AtcScenarioVolumeRow[] = [...scenarioMap.values()]
    .map((b) => ({ id: b.id, label: b.label, count: b.rows.length }))
    .sort((a, b) => b.count - a.count);

  const scenarioLearnings: AtcScenarioLearning[] = [...scenarioMap.values()]
    .map((b) => {
      const hRows = b.rows.filter((x) => typeof x.hostility_reached === "number");
      const hAvg = hRows.length > 0 ? hRows.reduce((s, x) => s + (x.hostility_reached ?? 0), 0) / hRows.length : 1;
      const hMax = hRows.length > 0 ? Math.max(...hRows.map((x) => x.hostility_reached ?? 1)) : 1;
      const sAvg = b.rows.reduce((s, x) => s + asNumber(x.overall_score, 0), 0) / b.rows.length;
      const topTriggers = [...b.triggerCounts.entries()]
        .sort((a, c) => c[1] - a[1])
        .slice(0, 3)
        .map(([k]) => k);
      const sampleSituation =
        typeof b.rows[0]?.insights?.learningSummary === "string" && b.rows[0].insights.learningSummary.trim()
          ? (b.rows[0].insights.learningSummary as string)
          : b.rows[0]?.summary ?? "";
      return {
        scenarioId: b.id,
        scenarioTitle: b.label,
        callCount: b.rows.length,
        avgHostility: Math.round(hAvg * 10) / 10,
        maxHostility: hMax,
        avgScore: Math.round(sAvg),
        commonTriggers: topTriggers,
        sampleSituation,
      };
    })
    .sort((a, b) => b.callCount - a.callCount);

  // Escalation triggers (across all real calls)
  const triggerTotals = new Map<string, number>();
  for (const r of rows) {
    const triggers = asStringArray(r.insights?.escalationTriggers);
    const seen = new Set(triggers);
    for (const t of seen) {
      triggerTotals.set(t, (triggerTotals.get(t) ?? 0) + 1);
    }
  }
  const totalTriggerHits = [...triggerTotals.values()].reduce((s, c) => s + c, 0);
  const escalationTriggers: AtcEscalationTriggerRow[] = [...triggerTotals.entries()]
    .map(([trigger, count]) => ({
      trigger,
      count,
      share: totalTriggerHits > 0 ? count / totalTriggerHits : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Hostility distribution
  const hostilityCounts = new Map<number, number>();
  for (const lvl of [1, 2, 3, 4, 5]) hostilityCounts.set(lvl, 0);
  for (const r of rows) {
    const lvl = Math.min(5, Math.max(1, Math.round(asNumber(r.hostility_reached, 1))));
    hostilityCounts.set(lvl, (hostilityCounts.get(lvl) ?? 0) + 1);
  }
  const hostilityDistribution: AtcHostilityBucket[] = [1, 2, 3, 4, 5].map((lvl) => {
    const count = hostilityCounts.get(lvl) ?? 0;
    return {
      level: lvl,
      label: HOSTILITY_LABELS[lvl] ?? `Nivel ${lvl}`,
      count,
      share: total > 0 ? count / total : 0,
    };
  });

  // Protocol compliance per ATC rubric criterion
  const protocolCompliance: AtcProtocolComplianceRow[] = ATC_RUBRIC.map((criterion) => {
    const vals: number[] = [];
    for (const r of rows) {
      const raw = r.scores?.[criterion.id];
      if (typeof raw === "number" && Number.isFinite(raw)) {
        vals.push(raw);
      } else if (raw && typeof raw === "object" && "score" in raw) {
        const s = asNumber((raw as { score?: unknown }).score, NaN);
        if (Number.isFinite(s)) vals.push(s);
      }
    }
    const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length / 100 : 0;
    return {
      criterionId: criterion.id,
      rule: criterion.label,
      compliance: Math.max(0, Math.min(1, avg)),
      note: criterion.lookFor[0] ?? criterion.description,
    };
  });

  // Top 25% vs Resto
  const sorted = [...rows].sort((a, b) => asNumber(b.overall_score, 0) - asNumber(a.overall_score, 0));
  const topCount = Math.max(1, Math.ceil(sorted.length * 0.25));
  const top = sorted.slice(0, topCount);
  const rest = sorted.slice(topCount);
  const restSafe = rest.length > 0 ? rest : sorted;

  const avgMetric = (list: CallDbRow[], fn: (r: CallDbRow) => number | null): number | null => {
    const vals = list.map(fn).filter((v): v is number => v !== null && Number.isFinite(v));
    if (vals.length === 0) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const scoreOf = (r: CallDbRow, id: AtcCriterionId): number | null => {
    const raw = r.scores?.[id];
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
    if (raw && typeof raw === "object" && "score" in raw) {
      const s = asNumber((raw as { score?: unknown }).score, NaN);
      return Number.isFinite(s) ? s : null;
    }
    return null;
  };

  const topScore = avgMetric(top, (r) => asNumber(r.overall_score, 0)) ?? 0;
  const restScore = avgMetric(restSafe, (r) => asNumber(r.overall_score, 0)) ?? 0;
  const topGreeting = avgMetric(top, (r) => scoreOf(r, "greeting")) ?? 0;
  const restGreeting = avgMetric(restSafe, (r) => scoreOf(r, "greeting")) ?? 0;
  const topEmpathy = avgMetric(top, (r) => scoreOf(r, "empathy")) ?? 0;
  const restEmpathy = avgMetric(restSafe, (r) => scoreOf(r, "empathy")) ?? 0;
  const topValidation = avgMetric(top, (r) => scoreOf(r, "validation")) ?? 0;
  const restValidation = avgMetric(restSafe, (r) => scoreOf(r, "validation")) ?? 0;
  const topClosing = avgMetric(top, (r) => scoreOf(r, "closing_survey")) ?? 0;
  const restClosing = avgMetric(restSafe, (r) => scoreOf(r, "closing_survey")) ?? 0;
  const topDur = avgMetric(top, (r) => asNumber(r.duration_sec, 0)) ?? 0;
  const restDur = avgMetric(restSafe, (r) => asNumber(r.duration_sec, 0)) ?? 0;

  const topPatterns: AtcTopPatternRow[] = [
    {
      metric: "Puntaje global Pauta ATC",
      top: `${Math.round(topScore)}/100`,
      rest: `${Math.round(restScore)}/100`,
      insight: "Brecha de desempeño entre el cuartil superior y el resto de llamadas reales.",
    },
    {
      metric: "Saludo y personalización",
      top: `${Math.round(topGreeting)}%`,
      rest: `${Math.round(restGreeting)}%`,
      insight: "Presentación WIN, nombre del asesor y trato personalizado desde el inicio.",
    },
    {
      metric: "Empatía y contención",
      top: `${Math.round(topEmpathy)}%`,
      rest: `${Math.round(restEmpathy)}%`,
      insight: "Capacidad de contener al cliente antes de escalar a validación o reclamo.",
    },
    {
      metric: "Validación de identidad",
      top: `${Math.round(topValidation)}%`,
      rest: `${Math.round(restValidation)}%`,
      insight: "Resguardo de confidencialidad y aplicación del protocolo de titularidad.",
    },
    {
      metric: "Cierre y encuesta",
      top: `${Math.round(topClosing)}%`,
      rest: `${Math.round(restClosing)}%`,
      insight: "Verificación de comprensión, App Mi WIN y derivación a encuesta.",
    },
    {
      metric: "Duración promedio de llamada",
      top: formatDuration(topDur),
      rest: formatDuration(restDur),
      insight: "Tiempo medio de resolución en llamadas reales analizadas.",
    },
  ];

  return {
    totalCalls: total,
    periodLabel: `Datos reales Supabase · ${total} llamada${total === 1 ? "" : "s"} ATC analizada${total === 1 ? "" : "s"}`,
    avgScore: Math.round(scoresSum / total),
    avgHostility: Math.round(avgHostility * 10) / 10,
    resolvedRate: resolvedCount / total,
    avgDurationSec: Math.round(avgDurationSec),
    scenarioVolume,
    escalationTriggers,
    protocolCompliance,
    topPatterns,
    hostilityDistribution,
    scenarioLearnings,
  };
}

function buildSalesInsights(rows: CallDbRow[]): RealSalesInsights {
  const total = rows.length;
  if (total === 0) return emptySales();

  const lossReasonCounts = new Map<LossReason, number>();
  const objectionCounts = new Map<ObjectionKind, { total: number; sales: number }>();
  let agreementMatches = 0;
  let agreementTotal = 0;

  for (const r of rows) {
    const isSale = r.outcome === "sale";
    const lr = r.insights?.lossReason;
    if (!isSale && typeof lr === "string" && lr.trim()) {
      const key = lr.trim() as LossReason;
      lossReasonCounts.set(key, (lossReasonCounts.get(key) ?? 0) + 1);
    }
    for (const obj of asStringArray(r.insights?.objections)) {
      const key = obj as ObjectionKind;
      const cur = objectionCounts.get(key) ?? { total: 0, sales: 0 };
      cur.total += 1;
      if (isSale) cur.sales += 1;
      objectionCounts.set(key, cur);
    }
    const incTyp = r.insights?.inconcertTypification;
    const aiTyp = r.insights?.aiTypification;
    if (typeof incTyp === "string" && typeof aiTyp === "string" && incTyp && aiTyp) {
      agreementTotal += 1;
      if (incTyp === aiTyp) agreementMatches += 1;
    }
  }

  const lossReasons = [...lossReasonCounts.entries()]
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count);

  const totalLost = lossReasons.reduce((s, r) => s + r.count, 0);
  const objections = [...objectionCounts.entries()]
    .map(([kind, stats]) => ({
      kind,
      share: total > 0 ? stats.total / total : 0,
      conversionWhenRaised: stats.total > 0 ? stats.sales / stats.total : 0,
    }))
    .sort((a, b) => b.share - a.share);

  return {
    totalCalls: total,
    periodLabel: `Datos reales Supabase · ${total} llamada${total === 1 ? "" : "s"} de venta analizada${total === 1 ? "" : "s"}`,
    totalLost,
    lossReasons,
    lossMoments: [],
    objections,
    topPatterns: [],
    typificationOverall: agreementTotal > 0 ? agreementMatches / agreementTotal : null,
  };
}

export async function loadCallInsights(): Promise<CallInsightsData> {
  if (!supabaseConfigured()) {
    return { source: "unconfigured", atc: emptyAtc(), sales: emptySales() };
  }

  try {
    const client = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const { data, error } = await client
      .from("calls")
      .select(
        "id, rubric_type, advisor_id, customer_name, scenario_id, scenario_title, duration_sec, hostility_reached, outcome, summary, scores, overall_score, analyzed_at, insights",
      )
      .order("analyzed_at", { ascending: false });

    if (error) {
      return { source: "error", errorMessage: error.message, atc: emptyAtc(), sales: emptySales() };
    }

    const rows = (data ?? []) as CallDbRow[];
    const atcRows = rows.filter((r) => r.rubric_type === "atc");
    const salesRows = rows.filter((r) => r.rubric_type === "comercial");

    return {
      source: "supabase",
      atc: buildAtcInsights(atcRows),
      sales: buildSalesInsights(salesRows),
    };
  } catch (err) {
    return {
      source: "error",
      errorMessage: err instanceof Error ? err.message : "Error desconocido al cargar llamadas reales.",
      atc: emptyAtc(),
      sales: emptySales(),
    };
  }
}
