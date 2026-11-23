import type { District, Plan } from "@/lib/domain/catalog";
import type { SegmentMix } from "@/lib/domain/rfm";

/** Simulated fibre plans. Prices are illustrative, not WIN's tariff. */
export const PLANS: readonly Plan[] = [
  { id: "fibra-300", name: "WIN Fibra 300", mbps: 300, price: 79, promoPrice: 69, promoMonths: 6, extras: "Router WiFi 6 incluido" },
  { id: "fibra-600", name: "WIN Fibra 600", mbps: 600, price: 99, promoPrice: 85, promoMonths: 6, extras: "Router WiFi 6 + 1 repetidor" },
  { id: "fibra-1000", name: "WIN Fibra 1000", mbps: 1000, price: 129, promoPrice: 109, promoMonths: 6, extras: "WiFi 6 Mesh x2 + IP fija opcional" },
  { id: "fibra-1000-tv", name: "WIN Fibra 1000 + WIN TV", mbps: 1000, price: 149, promoPrice: 129, promoMonths: 6, extras: "Mesh x2 + WIN TV con 120 canales" },
];

export const PLAN_BY_ID: Record<string, Plan> = Object.fromEntries(PLANS.map((plan) => [plan.id, plan]));

export const DISTRICTS: readonly District[] = [
  { id: "surco", name: "Santiago de Surco", city: "Lima", zoneValue: "alto", competitionHigh: true },
  { id: "miraflores", name: "Miraflores", city: "Lima", zoneValue: "alto", competitionHigh: true },
  { id: "la-molina", name: "La Molina", city: "Lima", zoneValue: "alto", competitionHigh: false },
  { id: "sjl", name: "San Juan de Lurigancho", city: "Lima", zoneValue: "emergente", competitionHigh: false },
  { id: "los-olivos", name: "Los Olivos", city: "Lima", zoneValue: "medio", competitionHigh: false },
  { id: "smp", name: "San Martín de Porres", city: "Lima", zoneValue: "medio", competitionHigh: true },
  { id: "comas", name: "Comas", city: "Lima", zoneValue: "emergente", competitionHigh: false },
  { id: "ate", name: "Ate", city: "Lima", zoneValue: "emergente", competitionHigh: false },
  { id: "chorrillos", name: "Chorrillos", city: "Lima", zoneValue: "medio", competitionHigh: false },
  { id: "callao", name: "Callao", city: "Callao", zoneValue: "medio", competitionHigh: true },
  { id: "cayma", name: "Cayma", city: "Arequipa", zoneValue: "alto", competitionHigh: false },
  { id: "jlbyr", name: "José Luis Bustamante y Rivero", city: "Arequipa", zoneValue: "medio", competitionHigh: false },
  { id: "victor-larco", name: "Víctor Larco Herrera", city: "Trujillo", zoneValue: "alto", competitionHigh: false },
  { id: "la-esperanza", name: "La Esperanza", city: "Trujillo", zoneValue: "emergente", competitionHigh: false },
];

export const DISTRICT_BY_ID: Record<string, District> = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));

/** The whole active base by RFM segment: Monitor + Risk = 33%. */
export const BASE_MIX: SegmentMix = { platinum: 0.14, gold: 0.22, silver: 0.31, monitor: 0.19, risk: 0.14 };

/** Everything ever acquired, by the segment it ended up in: Monitor + Risk = 46%. */
export const ACQUIRED_MIX: SegmentMix = { platinum: 0.09, gold: 0.17, silver: 0.28, monitor: 0.25, risk: 0.21 };
