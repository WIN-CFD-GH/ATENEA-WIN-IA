import type {
  AiPersona,
  AiPersonaInput,
  PersonaHostilityLevel,
  PersonaKnowledgeLevel,
  PersonaStatus,
  PersonaUrgency,
} from "@/lib/domain/ai-personas";
import type { ScenarioAcademyId } from "@/lib/domain/admin-scenarios";
import { supabaseAdminConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function buildSeedPersonas(): AiPersona[] {
  const now = new Date().toISOString();

  const commercial: AiPersona[] = [
    {
      id: "com-cliente-precio",
      name: "Cliente por Precio",
      academy: "comercial",
      clientType: "Prospecto residencial sensible al costo mensual",
      hostilityLevel: 3,
      personality: "Calculador, directo, compara cada sol",
      knowledgeLevel: "intermedio",
      urgency: "media",
      objective: "Conseguir el menor costo mensual posible sin perder estabilidad.",
      behavior: "Pide descuentos desde el inicio y cuestiona cualquier cargo adicional o costo de instalación.",
      frequentPhrases: [
        "¿Cuánto me va a costar al mes exactamente?",
        "Mi operador actual me cobra menos por los mismos megas.",
        "Si no hay promoción, prefiero quedarme como estoy.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "com-cliente-competencia",
      name: "Cliente por Competencia",
      academy: "comercial",
      clientType: "Usuario actual de operador competidor",
      hostilityLevel: 4,
      personality: "Escéptico, leal a su proveedor actual salvo prueba clara",
      knowledgeLevel: "alto",
      urgency: "baja",
      objective: "Validar si WIN realmente supera en estabilidad y latencia a su operador actual.",
      behavior: "Compara fibra simétrica, ping en juegos/videollamadas y exige garantías reales de soporte.",
      frequentPhrases: [
        "Con mi operador actual casi no tengo cortes, ¿por qué cambiaría?",
        "¿Qué me garantiza que su fibra no se sature en la noche?",
        "La competencia me ofreció duplicar velocidad por 6 meses.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "com-cliente-indeciso",
      name: "Cliente Indeciso",
      academy: "comercial",
      clientType: "Prospecto que posterga la decisión de compra",
      hostilityLevel: 2,
      personality: "Amable pero evasivo, teme equivocarse",
      knowledgeLevel: "basico",
      urgency: "baja",
      objective: "Entender el servicio sin comprometerse en la primera llamada.",
      behavior: "Acepta los beneficios pero dice que debe consultarlo con su pareja o familia antes de decidir.",
      frequentPhrases: [
        "Suena bien, pero lo voy a pensar con calma.",
        "Tengo que consultarlo primero en casa antes de dar mis datos.",
        "¿Me puedes enviar la info y te aviso la próxima semana?",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "com-cliente-informado",
      name: "Cliente Informado",
      academy: "comercial",
      clientType: "Prospecto técnico que investigó planes y especificaciones",
      hostilityLevel: 3,
      personality: "Analítico, preciso, orientado a detalles técnicos",
      knowledgeLevel: "alto",
      urgency: "media",
      objective: "Confirmar condiciones técnicas (simetría, router WiFi 6, cobertura FTTH, permanencia).",
      behavior: "Hace preguntas específicas de velocidad de subida, cobertura exacta y letra chica del contrato.",
      frequentPhrases: [
        "¿La velocidad de subida es 100% simétrica o tiene tope?",
        "¿Qué modelo de router entregan y soporta banda 5 GHz?",
        "Quiero saber si hay penalidad por baja anticipada.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "com-cliente-desconfiado",
      name: "Cliente Desconfiado",
      academy: "comercial",
      clientType: "Prospecto con mala experiencia previa en telecomunicaciones",
      hostilityLevel: 5,
      personality: "Cauteloso, suspicaz ante ofertas telefónicas",
      knowledgeLevel: "intermedio",
      urgency: "baja",
      objective: "Evitar cobros ocultos, cambios de tarifa sorpresa o contratos engañosos.",
      behavior: "Interrumpe cuando percibe discurso de venta rápido y exige transparencia total en facturación.",
      frequentPhrases: [
        "Siempre dicen un precio y luego en el recibo llega otro.",
        "¿Dónde está la letra chica de esa promoción?",
        "No quiero dar mi DNI si no me aseguras por escrito el monto.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "com-cliente-apurado",
      name: "Cliente Apurado",
      academy: "comercial",
      clientType: "Prospecto con tiempo muy limitado durante la llamada",
      hostilityLevel: 4,
      personality: "Impaciente, pragmático, va directo al grano",
      knowledgeLevel: "intermedio",
      urgency: "alta",
      objective: "Saber en menos de dos minutos si hay cobertura, precio final y fecha de instalación.",
      behavior: "Corta explicaciones largas y pide resumen ejecutivo inmediato para decidir en el acto.",
      frequentPhrases: [
        "Tengo una reunión en 3 minutos, dime lo concreto.",
        "¿Hay cobertura en mi dirección sí o no?",
        "Dime precio final e instalación, sin rodeos.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
  ];

  const atc: AiPersona[] = [
    {
      id: "atc-cliente-colaborativo",
      name: "Cliente Colaborativo",
      academy: "atc",
      clientType: "Titular dispuesto a seguir indicaciones paso a paso",
      hostilityLevel: 2,
      personality: "Cordial, paciente, responde con claridad",
      knowledgeLevel: "intermedio",
      urgency: "baja",
      objective: "Resolver su consulta o gestión siguiendo el proceso indicado por el asesor.",
      behavior: "Entrega DNI, código de validación y realiza verificaciones sin fricción.",
      frequentPhrases: [
        "Claro, te dicto mi DNI para validar.",
        "Muchas gracias, quedo atento a los pasos.",
        "Sí, ya estoy frente al router, dime qué reviso.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "atc-cliente-confundido",
      name: "Cliente Confundido",
      academy: "atc",
      clientType: "Cliente con dificultad para entender recibos o pasos técnicos",
      hostilityLevel: 3,
      personality: "Desorientado, necesita explicaciones simples y empáticas",
      knowledgeLevel: "basico",
      urgency: "media",
      objective: "Comprender el motivo del cobro, saldo o procedimiento sin tecnicismos.",
      behavior: "Pide que le repitan los montos o fechas y duda sobre qué opción elegir.",
      frequentPhrases: [
        "No entiendo por qué me salió ese monto en el recibo.",
        "¿Me lo puedes explicar más sencillo, por favor?",
        "Disculpa, no sé dónde ver ese código que me pides.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "atc-cliente-inseguro",
      name: "Cliente Inseguro",
      academy: "atc",
      clientType: "Cliente temeroso de cometer errores o perder su servicio",
      hostilityLevel: 3,
      personality: "Preocupado, busca confirmación constante",
      knowledgeLevel: "basico",
      urgency: "media",
      objective: "Asegurarse de que su gestión no cortará el servicio ni generará penalidades.",
      behavior: "Pregunta varias veces si el cambio es reversible y pide confirmación de cada paso.",
      frequentPhrases: [
        "¿Seguro que esto no me va a cortar el internet hoy?",
        "¿No me van a cobrar multa si hago este cambio?",
        "Prefiero confirmar bien antes de aceptar.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "atc-cliente-molesto",
      name: "Cliente Molesto",
      academy: "atc",
      clientType: "Cliente frustrado por demora o inconveniente previo",
      hostilityLevel: 4,
      personality: "Exigente, tono firme, espera solución rápida",
      knowledgeLevel: "intermedio",
      urgency: "alta",
      objective: "Obtener una solución concreta y compensación o fecha cierta de atención.",
      behavior: "Se queja de haber llamado antes sin respuesta, pero baja la tensión si el asesor muestra empatía y dominio.",
      frequentPhrases: [
        "Ya es la segunda vez que llamo por lo mismo.",
        "Necesito que me lo resuelvan hoy, no con excusas.",
        "¿Cuánto tiempo más tengo que esperar?",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "atc-cliente-hostil",
      name: "Cliente Hostil",
      academy: "atc",
      clientType: "Cliente muy alterado por falla reiterada o cobro indebido",
      hostilityLevel: 5,
      personality: "Confrontacional, interrumpe, cuestiona el protocolo",
      knowledgeLevel: "intermedio",
      urgency: "alta",
      objective: "Exigir solución inmediata o escalamiento con supervisión.",
      behavior: "Se niega inicialmente a validar identidad si no siente escucha activa; solo coopera tras contención profesional.",
      frequentPhrases: [
        "¡No me pidas tantos datos y soluciónalo ya!",
        "El servicio es pésimo, quiero hablar con un supervisor.",
        "Si no me das una solución real, doy de baja todo hoy mismo.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
    {
      id: "atc-cliente-critico",
      name: "Cliente Crítico",
      academy: "atc",
      clientType: "Caso extremo con amenaza formal de baja o reclamo regulatorio",
      hostilityLevel: 7,
      personality: "Severo, exigente, cita reclamos formales / OSIPTEL",
      knowledgeLevel: "alto",
      urgency: "critica",
      objective: "Lograr resolución inmediata o registro formal de reclamo con código de atención.",
      behavior: "Presiona al máximo al asesor, exige cumplimiento estricto de plazos y no acepta respuestas genéricas.",
      frequentPhrases: [
        "Voy a presentar un reclamo formal ante OSIPTEL hoy mismo.",
        "Dame tu nombre completo y el código de registro de esta llamada.",
        "No voy a aceptar otro plazo incumplido.",
      ],
      status: "activo",
      version: 1,
      source: "seed",
      updatedAt: now,
    },
  ];

  return [...commercial, ...atc];
}

let memoryPersonas: AiPersona[] | null = null;

function getMemoryPersonas(): AiPersona[] {
  if (memoryPersonas === null) {
    memoryPersonas = buildSeedPersonas();
  }
  return memoryPersonas;
}

type PersonaRow = {
  id: string;
  name: string;
  academy: string;
  client_type: string;
  hostility_level: number;
  personality: string;
  knowledge_level: string;
  urgency: string;
  objective: string;
  behavior: string;
  frequent_phrases: string[] | null;
  status: string;
  version: number;
  parent_persona_id: string | null;
  source: string;
  updated_at: string;
};

function mapRowToPersona(row: PersonaRow): AiPersona {
  return {
    id: row.id,
    name: row.name,
    academy: row.academy as ScenarioAcademyId,
    clientType: row.client_type ?? "",
    hostilityLevel: (Math.min(7, Math.max(1, row.hostility_level ?? 3)) as PersonaHostilityLevel),
    personality: row.personality ?? "",
    knowledgeLevel: (row.knowledge_level as PersonaKnowledgeLevel) || "intermedio",
    urgency: (row.urgency as PersonaUrgency) || "media",
    objective: row.objective ?? "",
    behavior: row.behavior ?? "",
    frequentPhrases: row.frequent_phrases ?? [],
    status: (row.status as PersonaStatus) || "activo",
    version: row.version ?? 1,
    ...(row.parent_persona_id ? { parentPersonaId: row.parent_persona_id } : {}),
    source: row.source === "custom" ? "custom" : "seed",
    updatedAt: row.updated_at ?? new Date().toISOString(),
  };
}

function mapPersonaToRow(persona: AiPersona): Record<string, unknown> {
  return {
    id: persona.id,
    name: persona.name,
    academy: persona.academy,
    client_type: persona.clientType,
    hostility_level: persona.hostilityLevel,
    personality: persona.personality,
    knowledge_level: persona.knowledgeLevel,
    urgency: persona.urgency,
    objective: persona.objective,
    behavior: persona.behavior,
    frequent_phrases: persona.frequentPhrases,
    status: persona.status,
    version: persona.version,
    parent_persona_id: persona.parentPersonaId ?? null,
    source: persona.source,
    updated_at: persona.updatedAt,
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

function makeUniqueId(base: string, existing: readonly AiPersona[]): string {
  const ids = new Set(existing.map((p) => p.id));
  const cleanBase = base || "persona-ia";
  if (!ids.has(cleanBase)) return cleanBase;
  let counter = 2;
  while (ids.has(`${cleanBase}-${counter}`)) counter += 1;
  return `${cleanBase}-${counter}`;
}

export async function listAiPersonas(): Promise<AiPersona[]> {
  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("personas")
      .select("*")
      .order("updated_at", { ascending: false });
    if (!error && data) {
      return (data as PersonaRow[]).map(mapRowToPersona);
    }
  }
  return [...getMemoryPersonas()];
}

export async function createAiPersona(input: AiPersonaInput): Promise<AiPersona> {
  const existing = await listAiPersonas();
  const id = makeUniqueId(`${input.academy}-${slugify(input.name)}`, existing);
  const now = new Date().toISOString();
  const created: AiPersona = {
    id,
    ...input,
    version: 1,
    source: "custom",
    updatedAt: now,
  };

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("personas")
      .insert(mapPersonaToRow(created))
      .select("*")
      .single();
    if (!error && data) {
      return mapRowToPersona(data as PersonaRow);
    }
  }

  memoryPersonas = [created, ...getMemoryPersonas()];
  return created;
}

export async function updateAiPersona(id: string, input: AiPersonaInput): Promise<AiPersona | null> {
  const now = new Date().toISOString();

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("personas")
      .update({
        name: input.name,
        academy: input.academy,
        client_type: input.clientType,
        hostility_level: input.hostilityLevel,
        personality: input.personality,
        knowledge_level: input.knowledgeLevel,
        urgency: input.urgency,
        objective: input.objective,
        behavior: input.behavior,
        frequent_phrases: input.frequentPhrases,
        status: input.status,
        updated_at: now,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (!error) {
      return data ? mapRowToPersona(data as PersonaRow) : null;
    }
  }

  const current = getMemoryPersonas();
  const index = current.findIndex((p) => p.id === id);
  if (index === -1) return null;
  const updated: AiPersona = {
    ...current[index]!,
    ...input,
    updatedAt: now,
  };
  const next = [...current];
  next[index] = updated;
  memoryPersonas = next;
  return updated;
}

export async function toggleAiPersonaStatus(id: string): Promise<AiPersona | null> {
  const existing = await listAiPersonas();
  const current = existing.find((p) => p.id === id);
  if (current === undefined) return null;

  const now = new Date().toISOString();
  const nextStatus: PersonaStatus = current.status === "activo" ? "inactivo" : "activo";

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("personas")
      .update({ status: nextStatus, updated_at: now })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (!error) {
      return data ? mapRowToPersona(data as PersonaRow) : null;
    }
  }

  const mem = getMemoryPersonas();
  const index = mem.findIndex((p) => p.id === id);
  if (index === -1) return null;
  const updated: AiPersona = {
    ...mem[index]!,
    status: nextStatus,
    updatedAt: now,
  };
  const next = [...mem];
  next[index] = updated;
  memoryPersonas = next;
  return updated;
}

export async function duplicateAiPersona(id: string): Promise<AiPersona | null> {
  const existing = await listAiPersonas();
  const origin = existing.find((p) => p.id === id);
  if (origin === undefined) return null;

  const now = new Date().toISOString();
  const copyId = makeUniqueId(`${origin.id}-copia`, existing);
  const duplicated: AiPersona = {
    ...origin,
    id: copyId,
    name: `${origin.name} (Copia)`,
    version: 1,
    parentPersonaId: origin.id,
    source: "custom",
    updatedAt: now,
  };

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("personas")
      .insert(mapPersonaToRow(duplicated))
      .select("*")
      .single();
    if (!error && data) {
      return mapRowToPersona(data as PersonaRow);
    }
  }

  memoryPersonas = [duplicated, ...getMemoryPersonas()];
  return duplicated;
}

export async function versionAiPersona(id: string): Promise<AiPersona | null> {
  const existing = await listAiPersonas();
  const origin = existing.find((p) => p.id === id);
  if (origin === undefined) return null;

  const now = new Date().toISOString();
  const nextVersion = origin.version + 1;
  const versionId = makeUniqueId(`${origin.id}-v${nextVersion}`, existing);
  const versioned: AiPersona = {
    ...origin,
    id: versionId,
    name: origin.name.replace(/\s+\(v\d+\)$/i, ""),
    version: nextVersion,
    parentPersonaId: origin.id,
    source: "custom",
    updatedAt: now,
  };

  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("personas")
      .insert(mapPersonaToRow(versioned))
      .select("*")
      .single();
    if (!error && data) {
      return mapRowToPersona(data as PersonaRow);
    }
  }

  memoryPersonas = [versioned, ...getMemoryPersonas()];
  return versioned;
}

export async function deleteAiPersona(id: string): Promise<boolean> {
  if (supabaseAdminConfigured()) {
    const supabase = createSupabaseAdminClient();
    const { error, count } = await supabase
      .from("personas")
      .delete({ count: "exact" })
      .eq("id", id);
    if (!error) {
      return (count ?? 0) > 0;
    }
  }

  const current = getMemoryPersonas();
  const next = current.filter((p) => p.id !== id);
  if (next.length === current.length) return false;
  memoryPersonas = next;
  return true;
}
