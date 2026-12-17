import type { AdminScenario } from "@/lib/domain/admin-scenarios";
import type { AiPersona } from "@/lib/domain/ai-personas";

import type { AtcScenarioContext } from "./atc-server";
import type {
  AtcCoachMissingStep,
  AtcCoachSignals,
  AtcCoachSituation,
  AtcCoachStage,
} from "./atc-types";
import type { CoachPersonaContext } from "./server";
import type {
  CoachMissingStep,
  CoachObjection,
  CoachSignals,
  CoachStage,
  CoachTurn,
} from "./types";

const OPENAI_RATE_LIMIT_COOLDOWN_MS = 60_000;
let rateLimitedUntilMs = 0;

export function recordOpenAiRateLimit(): void {
  rateLimitedUntilMs = Date.now() + OPENAI_RATE_LIMIT_COOLDOWN_MS;
}

export function isOpenAiRateLimited(): boolean {
  return Date.now() < rateLimitedUntilMs;
}

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function detectComercialObjection(text: string): CoachObjection {
  if (/muy caro|caro|precio|cuesta mucho|pagar mas|descuento|promocion|sube el precio|presupuesto/.test(text)) {
    return "precio";
  }
  if (/movistar|claro|entel|bitel|actual operador|mi operador|me ofrecen|otra empresa|competencia/.test(text)) {
    return "competidor";
  }
  if (/cobertura|llega a|mi zona|mi distrito|edificio|fibra real|llega fibra/.test(text)) {
    return "cobertura";
  }
  if (/lo voy a pensar|pensarlo|consultar con|despues|otro dia|luego me llamas|no estoy seguro/.test(text)) {
    return "lo_voy_a_pensar";
  }
  if (/velocidad|lento|megas|mbps|teletrabajo|gaming|cortes|estabilidad|latencia/.test(text)) {
    return "velocidad";
  }
  if (/soporte|atencion al cliente|reclamo|averias|call center|no contestan|tecnico/.test(text)) {
    return "soporte";
  }
  if (/contrato|permanencia|penalidad|cancelar|meses obligatorios|amarre/.test(text)) {
    return "contrato_permanencia";
  }
  if (/instalacion|instalan|demora|tecnico en casa|huecos|cableado|cuando vienen/.test(text)) {
    return "instalacion";
  }
  return "ninguna";
}

/**
 * Motor determinista de coaching Comercial basado en reglas y protocolo WIN.
 * Opera sin depender de OpenAI ni inventar tarifas o promociones.
 */
export function classifyComercialByRules(
  turns: readonly CoachTurn[],
  persona: CoachPersonaContext,
  scenario?: AdminScenario,
): CoachSignals {
  const advisorAll = normalizeText(turns.filter((t) => t.role === "advisor").map((t) => t.text).join(" "));
  const customerTurns = turns.filter((t) => t.role === "customer");
  const lastCustomer = normalizeText(customerTurns[customerTurns.length - 1]?.text ?? "");
  const previousCustomers = normalizeText(customerTurns.slice(0, -1).map((t) => t.text).join(" "));

  const objection = detectComercialObjection(lastCustomer);
  const repeatedObjection = objection !== "ninguna" && detectComercialObjection(previousCustomers) === objection;

  const hasGreeting = /(buenos dias|buenas tardes|buenas noches|hola|mi nombre es|habla|win)/.test(advisorAll);
  const hasDiscovery = /(cuantas personas|para que usa|teletrabajo|dispositivos|actualmente|operador|pagas hoy|necesitas|que velocidad|que valoras)/.test(advisorAll);
  const hasCoverage = /(direccion|distrito|referencia|cobertura|llega nuestra fibra)/.test(advisorAll);
  const hasOffer = /(plan|megas|mbps|soles|s\/|fibra simetrica|router|wi-fi)/.test(advisorAll);
  const hasBenefit = /(para que puedas|para tu trabajo|sin cortes|ideal para|te ayuda|beneficio|estable)/.test(advisorAll);
  const hasClose = /(agendamos|instalamos|fecha|horario|dni|datos|contratar|cerramos|procedemos|te parece si)/.test(advisorAll);

  let stage: CoachStage = "apertura";
  if (hasClose) stage = "cierre";
  else if (objection !== "ninguna") stage = "manejo_objeciones";
  else if (hasOffer) stage = "oferta";
  else if (hasDiscovery || turns.length >= 3) stage = "descubrimiento";

  let interest = persona.difficulty === "Avanzada" || scenario?.difficulty === "experto" ? 1.2 : 1.4;
  if (/no me interesa|corta|no quiero|dejame|basta|muy caro/.test(lastCustomer)) interest = 0.5;
  else if (/cuanto cuesta|como hago|cuando instalan|suena bien|si me interesa|adelante|quiero contratar/.test(lastCustomer)) interest = 2.6;
  else if (/me interesa|cuentame|que incluye|y la velocidad/.test(lastCustomer)) interest = 1.9;

  const missingProbabilities: Record<CoachMissingStep, number> = {
    opening_missing: hasGreeting ? 0.1 : 0.9,
    discovery_missing: hasDiscovery ? 0.1 : 0.85,
    coverage_missing: hasCoverage ? 0.1 : 0.75,
    benefit_missing: hasOffer && !hasBenefit ? 0.85 : 0.15,
    close_missing: hasClose ? 0.1 : 0.75,
  };

  return {
    objection,
    objectionConfidence: objection === "ninguna" ? 0 : 0.85,
    stage,
    stageConfidence: 0.8,
    interest,
    missingProbabilities,
    insistProbability: repeatedObjection ? 0.85 : 0.1,
  };
}

/**
 * Motor determinista de coaching ATC basado en la Pauta de Calidad WIN ATC.
 */
export function classifyAtcByRules(
  turns: readonly CoachTurn[],
  scenario: AtcScenarioContext,
  options?: { dbScenario?: AdminScenario; dbPersona?: AiPersona },
): AtcCoachSignals {
  const advisorAll = normalizeText(turns.filter((t) => t.role === "advisor").map((t) => t.text).join(" "));
  const customerTurns = turns.filter((t) => t.role === "customer");
  const lastCustomer = normalizeText(customerTurns[customerTurns.length - 1]?.text ?? "");
  const customerAll = normalizeText(customerTurns.map((t) => t.text).join(" "));

  const hasGreeting = /(gracias por llamar a win|buenos dias|buenas tardes|buenas noches|mi nombre es)/.test(advisorAll);
  const hasEmpathy = /(entiendo|lamento|comprendo|disculpa|te ayudo|con gusto|permiteme ayudarte)/.test(advisorAll);
  const hasValidation = /(dni|titular|direccion|telefono|correo|valida|confirma|token|6 digitos)/.test(advisorAll);
  const hasCode = /(codigo|ticket|crm|registro|numero de atencion|caso)/.test(advisorAll);
  const hasMiWin = /(mi win|app|aplicativo|portal|autogestion)/.test(advisorAll);
  const hasSurvey = /(encuesta|calificar|fue clara la informacion|alguna otra consulta)/.test(advisorAll);
  const hasHoldPhrase = /(un momento|unos segundos|permiteme validar|en linea|espera)/.test(advisorAll);

  const highFrustration = /(pesimo|harto|molesto|indignado|inaceptable|verguenza|no sirve|siempre lo mismo|me voy a dar de baja|osiptel|indecopi|libro de reclamaciones)/.test(lastCustomer);
  const mediumFrustration = /(otra vez|demora|nadie resuelve|no entiendo|por que me cobran|sigo sin|problema)/.test(lastCustomer);

  const baseHostility = options?.dbPersona
    ? Math.max(0, Math.min(4, Math.round((options.dbPersona.hostilityLevel - 1) * (4 / 6))))
    : options?.dbScenario
      ? Math.max(0, Math.min(4, Math.round((options.dbScenario.initialHostility - 1) * (4 / 6))))
      : 1;

  let hostility = baseHostility;
  if (highFrustration) hostility = Math.max(hostility, 3.5);
  else if (mediumFrustration) hostility = Math.max(hostility, 2.2);

  let situation: AtcCoachSituation = "ninguna";
  if (/libro de reclamaciones|reclamo|osiptel|indecopi|queja/.test(lastCustomer)) {
    situation = "queja_reclamo";
  } else if (hostility >= 3) {
    situation = "cliente_dificil";
  } else if ((scenario.requiresIdentityValidation || scenario.requiresToken) && !hasValidation) {
    situation = "validacion_identidad";
  } else if (/esperar|demora|cuanto tarda|sigo esperando/.test(lastCustomer) || (/espera|momento/.test(advisorAll) && !hasHoldPhrase)) {
    situation = "tiempo_espera";
  } else if (/gracias|listo|eso seria todo|ya me quedo claro/.test(lastCustomer) && !hasSurvey) {
    situation = "cierre_encuesta";
  } else if (!hasMiWin && turns.length >= 6) {
    situation = "autogestion_mi_win";
  } else if (turns.length >= 4 && !hasCode) {
    situation = "speech_normado";
  }

  let stage: AtcCoachStage = "saludo";
  if (hasSurvey || (/gracias|listo|eso seria todo|entendido/.test(lastCustomer) && turns.length >= 6)) {
    stage = "aseguramiento_cierre";
  } else if (turns.length >= 4 || hasCode || hasHoldPhrase) {
    stage = "gestion_solucion";
  } else if (turns.length >= 2 || hasGreeting) {
    stage = "sondeo_validacion";
  }

  const needsValidation = scenario.requiresIdentityValidation || scenario.requiresToken;
  const missingProbabilities: Record<AtcCoachMissingStep, number> = {
    greeting_missing: hasGreeting ? 0.1 : 0.9,
    empathy_missing: hasEmpathy ? 0.1 : /molest|problem|falla|corte|reclamo|cobr/.test(customerAll) ? 0.85 : 0.45,
    validation_missing: needsValidation && !hasValidation ? 0.9 : 0.1,
    code_missing: hasCode ? 0.1 : 0.75,
    survey_missing: hasSurvey ? 0.1 : 0.8,
  };

  return {
    situation,
    situationConfidence: situation === "ninguna" ? 0 : 0.85,
    stage,
    stageConfidence: 0.8,
    hostility,
    missingProbabilities,
  };
}
