import type { BadgeTone } from "@/components/ui/badge";

import type { AtcCriterionId, AtcCriterionScore } from "./atc-rubric";
import type { Improvement, PracticeTurn } from "./trainer";

/**
 * Preparación estructural del módulo Simulador ATC (RFC-0012).
 *
 * En fases futuras, los perfiles de cliente y escenarios se generarán
 * automáticamente a partir de las fuentes internas (Protocolos, Pauta de
 * calidad, Llamadas y Transcripciones) sin exponer esa capa documental al asesor.
 */

export type AtcHostilityLevel = 1 | 2 | 3 | 4 | 5;

export type AtcClientLevel = {
  level: AtcHostilityLevel;
  label: string;
  badge: string;
  tone: BadgeTone;
  description: string;
  focus: string;
};

export type AtcManagementScenario = {
  id: string;
  title: string;
  description: string;
  suggestedLevel: string;
};

export type AtcOutcome = "resolved" | "transferred" | "unresolved";

export const ATC_OUTCOME_LABELS: Record<AtcOutcome, string> = {
  resolved: "Resuelto en llamada",
  transferred: "Derivado / Escalado",
  unresolved: "No resuelto",
};

export type AtcScenarioHiddenInfo = {
  isOwner: boolean;
  dni: string;
  address: string;
  district: string;
  plan: string;
  lastBillAmount: string;
  sva: string;
  recentSuspension: string;
  tokenCode: string;
  reasonDetail: string;
  acceptanceCondition: string;
};

export type AtcScenario = {
  id: string;
  title: string;
  description: string;
  suggestedLevel: string;
  protocolRef: string;
  requiresIdentityValidation: boolean;
  requiresToken: boolean;
  customerName: string;
  customerAge: number;
  attitude: string;
  publicContext: string;
  openingLine: string;
  hidden: AtcScenarioHiddenInfo;
  focusCriteria: readonly AtcCriterionId[];
};

export type AtcPracticeSession = {
  id: string;
  scenarioId: string;
  advisorId: string;
  dateLabel: string;
  durationSec: number;
  outcome: AtcOutcome;
  transcript: readonly PracticeTurn[];
  evaluation: readonly AtcCriterionScore[];
  improvements: readonly Improvement[];
};

export const ATC_CLIENT_LEVELS: readonly AtcClientLevel[] = [
  {
    level: 1,
    label: "Cliente Colaborativo",
    badge: "Nivel 1",
    tone: "ready",
    description:
      "Mantiene un tono cordial, responde con claridad y sigue las indicaciones paso a paso.",
    focus: "Ideal para practicar apertura, validación básica y cierre ordenado.",
  },
  {
    level: 2,
    label: "Cliente Exigente",
    badge: "Nivel 2",
    tone: "info",
    description:
      "Solicita respuestas precisas, compara condiciones y espera seguridad en cada dato entregado.",
    focus: "Entrena claridad en políticas, plazos y explicación de condiciones.",
  },
  {
    level: 3,
    label: "Cliente Molesto",
    badge: "Nivel 3",
    tone: "progress",
    description:
      "Expresa incomodidad por un cobro, demora o falla previa y cuestiona el procedimiento.",
    focus: "Refuerza empatía, contención inicial y control del flujo de atención.",
  },
  {
    level: 4,
    label: "Cliente Hostil",
    badge: "Nivel 4",
    tone: "orange",
    description:
      "Eleva el tono, interrumpe con frecuencia y rechaza pasos de validación si no percibe solución.",
    focus: "Evalúa manejo emocional, firmeza respetuosa y respeto de protocolos.",
  },
  {
    level: 5,
    label: "Cliente Crítico",
    badge: "Nivel 5",
    tone: "failed",
    description:
      "Amenaza con baja inmediata, reclamo formal o escalamiento si no recibe atención efectiva.",
    focus: "Prueba contención avanzada, registro correcto y criterios de escalamiento.",
  },
];

export const ATC_MANAGEMENT_SCENARIOS: readonly AtcManagementScenario[] = [
  {
    id: "facturacion",
    title: "Facturación",
    description:
      "Consultas sobre emisión de recibos, fechas de vencimiento, medios de pago y ajustes.",
    suggestedLevel: "Nivel 1 – 3",
  },
  {
    id: "consulta-saldo",
    title: "Consulta de saldo",
    description:
      "Validación de monto pendiente, estado de pagos aplicados y plazos de reconexión.",
    suggestedLevel: "Nivel 1 – 2",
  },
  {
    id: "cambio-plan",
    title: "Cambio de plan",
    description:
      "Solicitudes de mejora o reducción de velocidad, condiciones vigentes y fecha de ejecución.",
    suggestedLevel: "Nivel 2 – 3",
  },
  {
    id: "portabilidad",
    title: "Portabilidad",
    description:
      "Orientación sobre requisitos, estado de solicitud y condiciones del servicio asociado.",
    suggestedLevel: "Nivel 2 – 4",
  },
  {
    id: "informacion-general",
    title: "Información general",
    description:
      "Consultas sobre cobertura, uso de canales de autogestión y dudas operativas frecuentes.",
    suggestedLevel: "Nivel 1",
  },
  {
    id: "validacion-identidad",
    title: "Validación de identidad",
    description:
      "Verificación de titularidad, preguntas de seguridad, código de verificación y manejo de negativas.",
    suggestedLevel: "Nivel 2 – 5",
  },
];
