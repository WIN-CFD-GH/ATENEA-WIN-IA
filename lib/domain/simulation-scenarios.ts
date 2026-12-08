import type {
  DifficultyLevel,
  SimulationScenarioItem,
} from "@/components/trainer/scenario-selector";
import { ATC_SCENARIOS } from "@/lib/mock/atc-trainer";
import { PERSONAS } from "@/lib/mock/trainer";

function mapCommercialDifficulty(difficulty: string): DifficultyLevel {
  const normalized = difficulty.toLowerCase();
  if (normalized.includes("avanzad") || normalized.includes("alta")) return 3;
  if (normalized.includes("intermedi") || normalized.includes("medi")) return 2;
  return 1;
}

/**
 * Convierte el catálogo Comercial a tarjetas de selección de escenario para el asesor,
 * sin exponer datos internos ocultos ni rúbricas.
 */
export function getCommercialSimulationScenarios(): SimulationScenarioItem[] {
  return PERSONAS.map((persona, index) => ({
    id: persona.id,
    indexLabel: `ESCENARIO ${index + 1}`,
    title: persona.archetype,
    subtitle: `${persona.name} · ${persona.district}`,
    difficulty: mapCommercialDifficulty(persona.difficulty),
    description: persona.publicContext,
    objective: persona.hidden.acceptanceCondition,
    href: `/entrenador/sesion/${persona.id}`,
  }));
}

const ATC_DIFFICULTY_BY_ID: Record<string, DifficultyLevel> = {
  "informacion-general": 1,
  "consulta-saldo": 1,
  facturacion: 2,
  "cambio-plan": 2,
  "soporte-tecnico": 2,
  "validacion-identidad": 2,
  "suspension-temporal": 2,
  reclamo: 3,
  "baja-retencion": 3,
};

/**
 * Convierte los escenarios ATC disponibles a tarjetas de selección para el asesor,
 * manteniendo ocultas las referencias internas de protocolo y evaluación.
 */
export function getAtcSimulationScenarios(): SimulationScenarioItem[] {
  return ATC_SCENARIOS.map((scenario, index) => ({
    id: scenario.id,
    indexLabel: `ESCENARIO ${index + 1}`,
    title: scenario.title,
    subtitle: `${scenario.customerName} · ${scenario.publicContext}`,
    difficulty: ATC_DIFFICULTY_BY_ID[scenario.id] ?? 2,
    description: scenario.description,
    objective: scenario.hidden.acceptanceCondition,
    href: `/entrenador-atc/sesion/${scenario.id}`,
  }));
}
