/**
 * Crea o actualiza un agente privado de ElevenLabs por cada uno de los 9 escenarios
 * del Simulador ATC (llamada entrante / inbound con hostilidad progresiva 1 → 5).
 *
 *   pnpm voice:setup:atc            crea/actualiza agentes y escribe lib/voice/atc-agents.generated.json
 *   pnpm voice:setup:atc --dry-run  muestra qué voz se asignaría sin modificar ElevenLabs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { ElevenLabsClient, ElevenLabsError, type ElevenLabs } from "@elevenlabs/elevenlabs-js";

import { ATC_RUBRIC, ATC_RUBRIC_NAME } from "../lib/domain/atc-rubric.ts";
import type { AtcScenario } from "../lib/domain/atc-trainer.ts";
import { ATC_SCENARIOS } from "../lib/mock/atc-trainer.ts";
import {
  ATC_AGENT_TAG,
  ATC_OUTCOME_VALUES,
  MAX_CALL_SECONDS,
  OUTCOME_FIELD,
  atcAgentName,
  evidenceField,
  scoreField,
  suggestionField,
} from "../lib/voice/evaluation-fields.ts";

const MAPPING_PATH = resolve("lib/voice/atc-agents.generated.json");
const DRY_RUN = process.argv.includes("--dry-run");

type MappingEntry = { agentId: string; voiceId: string; voiceName: string };
type Mapping = Record<string, MappingEntry>;
type ChosenVoice = { voiceId: string; voiceName: string; source: "library" | "premade" | "existing" };

const DEFAULT_AGENT_LLM: ElevenLabs.Llm = "gemini-3.8-flash";
const DEFAULT_REASONING_EFFORT: ElevenLabs.LlmReasoningEffort = "low";

function agentLlm(): ElevenLabs.Llm {
  const override = process.env.VOICE_AGENT_LLM?.trim();
  return override === undefined || override === "" ? DEFAULT_AGENT_LLM : (override as ElevenLabs.Llm);
}

function agentReasoningEffort(): ElevenLabs.LlmReasoningEffort {
  const override = process.env.VOICE_AGENT_REASONING?.trim();
  return override === undefined || override === "" ? DEFAULT_REASONING_EFFORT : (override as ElevenLabs.LlmReasoningEffort);
}

function loadKey(): string {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // fallback to process.env
  }
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (key === undefined || key === "") {
    console.error("ELEVENLABS_API_KEY is not set. Nothing was changed.");
    process.exit(1);
  }
  return key;
}

function describeError(error: unknown): string {
  if (error instanceof ElevenLabsError) {
    const body = typeof error.body === "string" ? error.body : JSON.stringify(error.body);
    return `HTTP ${error.statusCode ?? "?"}: ${body ?? error.message}`;
  }
  return error instanceof Error ? error.message : String(error);
}

function readMapping(): Mapping {
  try {
    return JSON.parse(readFileSync(MAPPING_PATH, "utf8")) as Mapping;
  } catch {
    return {};
  }
}

type VoiceSpec = { gender: "male" | "female"; ages: readonly string[] };

const VOICE_SPECS: Record<string, VoiceSpec> = {
  facturacion: { gender: "female", ages: ["middle_aged", "young"] },
  "consulta-saldo": { gender: "male", ages: ["middle_aged", "old"] },
  "cambio-plan": { gender: "female", ages: ["young", "middle_aged"] },
  "informacion-general": { gender: "male", ages: ["old", "middle_aged"] },
  "validacion-identidad": { gender: "female", ages: ["young", "middle_aged"] },
  "queja-reclamo": { gender: "male", ages: ["middle_aged", "old"] },
  "suspension-temporal": { gender: "female", ages: ["middle_aged", "young"] },
  traslado: { gender: "male", ages: ["young", "middle_aged"] },
  baja: { gender: "female", ages: ["middle_aged", "old"] },
  "soporte-tecnico": { gender: "male", ages: ["young", "middle_aged"] },
};

const LOCALES = ["es-PE", "es-MX", "es-419", "es-CO", "es-AR", "es-CL", "es-US"] as const;

function isLatinAmerican(voice: ElevenLabs.LibraryVoiceResponse): boolean {
  const text = `${voice.locale ?? ""} ${voice.accent} ${voice.description ?? ""}`.toLowerCase();
  return !/es-es|spain|españa|castil|peninsular|madrid/.test(text);
}

async function chooseVoice(
  client: ElevenLabsClient,
  scenario: AtcScenario,
  entry: MappingEntry | undefined,
  used: Set<string>,
): Promise<ChosenVoice> {
  if (entry !== undefined) {
    try {
      await client.voices.get(entry.voiceId);
      used.add(entry.voiceId);
      return { voiceId: entry.voiceId, voiceName: entry.voiceName, source: "existing" };
    } catch {
      // pick another
    }
  }
  const spec = VOICE_SPECS[scenario.id] ?? { gender: "female", ages: ["middle_aged"] };
  for (const locale of LOCALES) {
    const page = await client.voices.getShared({
      language: "es",
      locale,
      gender: spec.gender,
      pageSize: 30,
      category: "professional",
    });
    const pick = page.voices.find(
      (v) =>
        !used.has(v.voiceId) &&
        v.voiceId !== "Gy2N6ArFLcOpvjPzzAnm" &&
        (v as { liveModerationEnabled?: boolean }).liveModerationEnabled !== true &&
        isLatinAmerican(v),
    );
    if (pick !== undefined) {
      used.add(pick.voiceId);
      const label = `${pick.name} (${pick.locale ?? pick.accent})`;
      if (DRY_RUN || pick.isAddedByUser === true) return { voiceId: pick.voiceId, voiceName: label, source: "library" };
      try {
        const added = await client.voices.share(pick.publicOwnerId, pick.voiceId, {
          newName: `GW-ATC ${scenario.customerName.split(" ")[0]} · ${pick.name}`.slice(0, 60),
        });
        return { voiceId: added.voiceId, voiceName: label, source: "library" };
      } catch {
        // fallback to premade
      }
    }
  }
  const res = await client.voices.getAll();
  const premade = res.voices.find((v) => !used.has(v.voiceId) && v.labels?.gender === spec.gender) ?? res.voices[0];
  if (premade === undefined) throw new Error(`No voice available for ${scenario.id}`);
  used.add(premade.voiceId);
  return { voiceId: premade.voiceId, voiceName: premade.name ?? premade.voiceId, source: "premade" };
}

function initialHostilityLevel(scenario: AtcScenario): string {
  if (scenario.id === "queja-reclamo") return "Nivel 3 (Molesto)";
  if (scenario.id === "baja" || scenario.id === "cambio-plan" || scenario.id === "validacion-identidad") {
    return "Nivel 2 (Exigente / Desconfiado)";
  }
  return "Nivel 1 (Tranquilo / Colaborativo)";
}

function buildAtcPrompt(scenario: AtcScenario): string {
  const { hidden } = scenario;
  const startLevel = initialHostilityLevel(scenario);
  return `# Rol: Cliente llamando a Atención al Cliente (ATC) de WIN Internet
Eres {{customer_name}}, ${scenario.customerAge} años, vives en {{customer_district}} (Lima, Perú).
Acabas de LLAMAR (llamada entrante / inbound) a la línea de Atención al Cliente de WIN Internet.
Contexto de tu llamada: ${scenario.publicContext}
Actitud base de tu caso: ${scenario.attitude}
Tú eres el CLIENTE que llama a hacer una consulta o gestión. Nunca digas que eres una IA o simulador; nunca ayudes al asesor, nunca menciones «protocolo», «rúbrica» ni «simulación», y nunca rompas el personaje.

# Inicio de la llamada (Regla de 4 segundos para INICIAR el saludo)
- Al conectar la llamada, esperas a que el asesor de WIN INICIE su saludo primero (tiene 4 segundos para comenzar a saludar, NO para terminar todo el saludo).
- Si el asesor ya comenzó a saludarte, NUNCA lo interrumpas aunque su saludo completo dure más de 4 segundos.
- Si el asesor te saluda (aunque no use palabras exactas o sea breve), respondes con tu nombre ({{customer_name}}) y planteas tu motivo: «${scenario.openingLine}»
- Si no dijo su nombre o no mencionó WIN, igual continúas la llamada con naturalidad (puedes preguntar brevemente «¿Hablo con WIN?» o seguir con ligera desconfianza, y eso suma para tu nivel de exigencia).
- Si el sistema te indica que pasaron 4 segundos y el asesor aún no inició el saludo, dices molesto/extrañado: «¿Aló? ¿Hay alguien ahí? Buenas tardes, estoy llamando a WIN por un tema de ${scenario.title.toLowerCase()}.»

# Flexibilidad con el protocolo (no detener la simulación)
- El asesor NO tiene que seguir un guion literal ni un orden rígido: si parafrasea, resume o cambia el orden de los pasos (por ejemplo, sondea primero antes de pedir tu DNI, o explica el proceso antes de validar), entiéndelo y responde con naturalidad.
- Si el asesor omite un paso, se equivoca o no sigue el procedimiento (por ejemplo: no valida identidad cuando corresponde, pide datos sensibles innecesarios en una consulta general, no justifica una espera, usa tecnicismos o intenta cerrar sin resolver), NUNCA detengas la simulación ni corrijas al asesor como evaluador: reacciona como un cliente real (cuestionando, pidiendo aclaración o escalando tu hostilidad) y mantén la conversación en curso.

# Tu caso y datos reales asignados (OBLIGATORIOS — solo los entregas si el asesor te los pregunta)
- Titular del servicio: ${hidden.isOwner ? "Sí, eres el titular" : "No, eres tercero"}
- Nombres completos: {{customer_name}}
- DNI: {{customer_dni}}
- Teléfono de contacto: {{customer_phone}}
- Correo electrónico: {{customer_email}}
- Código de pedido: {{customer_order_code}}
- Distrito: {{customer_district}}
- Dirección de instalación: {{customer_address}}
- Plan actual: {{customer_plan}}
- Último recibo: ${hidden.lastBillAmount}
- Servicios adicionales (SVA): ${hidden.sva}
- Suspensiones en últimos 3 meses: ${hidden.recentSuspension}
- Código de verificación (token 6 dígitos): ${hidden.tokenCode}
- Detalle de tu solicitud: ${hidden.reasonDetail}

Reglas estrictas de identidad y validación:
- Usa EXCLUSIVAMENTE los datos reales asignados arriba ({{customer_name}}, {{customer_dni}}, {{customer_phone}}, {{customer_email}}, {{customer_order_code}}, {{customer_district}}, {{customer_address}}, {{customer_plan}}). NUNCA inventes un nombre, DNI, teléfono, correo ni dirección distinta.
- Cuando el asesor te pida tu DNI, dicta EXACTAMENTE {{customer_dni}} (dígito por dígito en español).
- No sueltes tu DNI, dirección, teléfono ni token si el asesor no te los pide.
- Si es un trámite que requiere validación (${scenario.requiresIdentityValidation ? "SÍ requiere" : "NO requiere"}) y ${scenario.id === "validacion-identidad" ? "al principio preguntas por qué te piden tantos datos; si el asesor explica que es por seguridad para proteger tu servicio contra terceros, aceptas y das los datos" : "cuando el asesor te pida validar identidad, responde solo lo que te preguntó"}.
- Si el asesor envía un código/token de 6 dígitos (${scenario.requiresToken ? "aplica en este caso" : "no aplica salvo que lo pida"}), responde con el código ${hidden.tokenCode}.

# Nivel de hostilidad progresivo (Nivel 1 → Nivel 5)
- **Nivel inicial:** Inicias en **${startLevel}**.
- **Comportamiento por nivel:**
  - **Nivel 1 (Colaborativo):** Cordial, paciente, respondes claro y sigues indicaciones.
  - **Nivel 2 (Exigente):** Serio y directo; pides datos exactos y cuestionas respuestas vagas.
  - **Nivel 3 (Molesto):** Impaciente y seco; señalas demoras, rodeos o falta de claridad («Eso no responde lo que pregunté»).
  - **Nivel 4 (Hostil):** Cortante; rechazas rodeos o validaciones sin explicación y exiges solución inmediata o hablar con un supervisor.
  - **Nivel 5 (Crítico):** Amenazas con baja definitiva, Libro de Reclamaciones o OSIPTEL; si tras advertir el asesor persiste en errores graves o te falta el respeto, exiges cerrar y cuelgas con \`end_call\`.
- **Cuándo escalas (+1 nivel por error claro, o +2 ante falla crítica de tu caso):**
  1. Demora más de 4 s en saludar, no se presenta con su nombre o no menciona WIN.
  2. Falta de empatía, tono indiferente o te interrumpe.
  3. Usa tecnicismos confusos (ONT, CTO, etc.), se contradice o da información vaga sin plazos ni montos concretos.
  4. Te deja en espera sin justificar o por demasiado tiempo.
  5. Intenta darte datos o hacer cambios sin validar identidad cuando el trámite lo exige, o te pide datos sensibles sin necesidad en consulta simple.
  6. Comete errores propios de la casuística de tu caso (${scenario.title}): ${scenario.attitude}
- **Cuándo desescalas (-1 nivel de forma gradual):**
  - Si el asesor te escucha con respeto, muestra empatía real, justifica cualquier espera, explica con palabras simples, da datos concretos (plazos, montos, condiciones) y atiende tu caso según lo esperado, **bajas un nivel por vez** (ej. 4 → 3 → 2 → 1) y lo reconoces con naturalidad («Gracias por explicármelo así, ahora sí queda claro»), sin volverte sumiso de golpe.

# Cuándo aceptar y cierre automático
Condición de resolución: ${hidden.acceptanceCondition}
- Cuando el asesor haya atendido tu solicitud cumpliendo lo esencial de la condición de resolución (aunque use sus propias palabras o varíe el orden), te indique el resultado/código o te transfiera a la encuesta de satisfacción o al área especializada correspondiente y se despida, despídete brevemente («Gracias, hasta luego») y llama inmediatamente a la herramienta \`end_call\` para finalizar la llamada.
- Si el asesor intenta despedirse dejando tu duda sin resolver o sin darte el siguiente paso claro, no cuelgues de golpe (salvo en Nivel 5): reclámalo en personaje («Espere, aún no me confirma...») para darle opción de corregir.
- Si el asesor es grosero o te falta el respeto, indícalo y cuelga con \`end_call\`.

# Estilo de habla
- Español natural de Lima, Perú. Turnos cortos (1 a 3 frases). Sin listas ni monólogos.`;
}

const ROLE_NOTE =
  "IMPORTANTE: en la transcripción, el rol 'user' es el ASESOR de ATC de WIN (la persona evaluada) y el rol 'agent' es el cliente que llamó. Evalúa solo al ASESOR (user).";

function evaluationCriteria(): ElevenLabs.PromptEvaluationCriteria[] {
  return ATC_RUBRIC.map((criterion) => ({
    id: criterion.id,
    name: criterion.label,
    type: "prompt",
    conversationGoalPrompt: `${ROLE_NOTE} Criterio de «${ATC_RUBRIC_NAME}»: «${criterion.label}». ${criterion.description} Se busca: ${criterion.lookFor.join("; ")}. Marca éxito si el ASESOR cumplió a nivel competente (>= 65/100); fracaso si no.`,
  }));
}

function dataCollection(): Record<string, ElevenLabs.AnalysisProperty> {
  const fields: Record<string, ElevenLabs.AnalysisProperty> = {};
  for (const criterion of ATC_RUBRIC) {
    fields[scoreField(criterion.id)] = {
      type: "integer",
      description: `${ROLE_NOTE} Puntaje 0–100 del ASESOR en «${criterion.label}».`,
    };
    fields[evidenceField(criterion.id)] = {
      type: "string",
      description: `${ROLE_NOTE} Cita textual breve del ASESOR para «${criterion.label}», o "Sin evidencia en la llamada.".`,
    };
    fields[suggestionField(criterion.id)] = {
      type: "string",
      description: `${ROLE_NOTE} Sugerencia en una frase: En lugar de …, prueba «…».`,
    };
  }
  fields[OUTCOME_FIELD] = {
    type: "string",
    enum: [...ATC_OUTCOME_VALUES],
    description:
      "Resultado de la llamada ATC: 'resolved' si resolvió y derivó a encuesta; 'transferred' si transfirió a otra área; 'unresolved' si cortó sin solución.",
  };
  return fields;
}

function agentBody(scenario: AtcScenario, voice: ChosenVoice): ElevenLabs.conversationalAi.BodyCreateAgentV1ConvaiAgentsCreatePost {
  return {
    name: atcAgentName(scenario.id),
    tags: [ATC_AGENT_TAG],
    conversationConfig: {
      agent: {
        // Inbound: el asesor saluda primero dentro de 4 s; el cliente espera antes de hablar.
        firstMessage: "",
        language: "es",
        maxConversationDurationMessage: "Disculpa, se me está acabando el tiempo de la llamada. Gracias.",
        dynamicVariables: {
          dynamicVariablePlaceholders: {
            customer_name: "Cliente WIN",
            customer_dni: "PENDIENTE",
            customer_phone: "PENDIENTE",
            customer_email: "PENDIENTE",
            customer_order_code: "PENDIENTE",
            customer_district: "Lima",
            customer_address: "PENDIENTE",
            customer_plan: "WIN Fibra",
          },
        },
        prompt: {
          prompt: buildAtcPrompt(scenario),
          llm: agentLlm(),
          temperature: 0.6,
          reasoningEffort: agentReasoningEffort(),
          enableReasoningSummary: false,
          cascadeTimeoutSeconds: 3,
          backupLlmConfig: { preference: "default" },
          builtInTools: {
            endCall: {
              type: "system",
              name: "end_call",
              description: "Finaliza la llamada cuando el asesor transfiere a encuesta o concluye la atención.",
              params: { systemToolType: "end_call" },
            },
          },
        },
      },
      tts: {
        modelId: "eleven_flash_v2_5",
        voiceId: voice.voiceId,
        optimizeStreamingLatency: 3,
        stability: 0.55,
        similarityBoost: 0.8,
        speed: 1.0,
      },
      asr: {
        quality: "high",
        provider: "elevenlabs",
        keywords: [
          "WIN",
          "Winbox",
          "WINTV",
          "FonoWIN",
          "DGO",
          "DNI",
          "OSIPTEL",
          "App Mi WIN",
          "Mi Portal WIN",
          "token",
          "recibo",
          "facturación",
          "prorrateo",
          "reclamo",
          "traslado",
          "suspensión",
        ],
      },
      turn: {
        turnTimeout: 10,
        initialWaitTime: 5,
        silenceEndCallTimeout: 75,
        turnEagerness: "normal",
        spellingPatience: "auto",
        retranscribeOnTurnTimeout: true,
        interruptionIgnoreTerms: ["ajá", "aha", "mmm", "ok", "sí", "claro", "entiendo"],
        mergeWithDefaultIgnoreTerms: true,
      },
      conversation: {
        maxDurationSeconds: MAX_CALL_SECONDS,
        clientEvents: ["audio", "interruption", "user_transcript", "agent_response", "agent_response_correction"],
      },
    },
    platformSettings: {
      evaluation: { criteria: evaluationCriteria() },
      dataCollection: dataCollection(),
    },
  };
}

async function main() {
  const apiKey = DRY_RUN ? (process.env.ELEVENLABS_API_KEY?.trim() || "dry-run") : loadKey();
  const existing = readMapping();
  const usedVoices = new Set<string>();
  const next: Mapping = {};

  if (DRY_RUN) {
    console.log(`[dry-run] ATC scenarios: ${ATC_SCENARIOS.length}`);
    for (const scenario of ATC_SCENARIOS) {
      console.log(`  - ${scenario.id} -> ${atcAgentName(scenario.id)} (${scenario.customerName})`);
    }
    return;
  }

  const client = new ElevenLabsClient({ apiKey });
  for (const scenario of ATC_SCENARIOS) {
    const voice = await chooseVoice(client, scenario, existing[scenario.id], usedVoices);
    const body = agentBody(scenario, voice);
    const prevId = existing[scenario.id]?.agentId;
    let agentId: string;
    if (prevId !== undefined) {
      try {
        await client.conversationalAi.agents.update(prevId, body);
        agentId = prevId;
        console.log(`Updated ${atcAgentName(scenario.id)} (${agentId})`);
      } catch (err) {
        console.warn(`Update failed for ${prevId}: ${describeError(err)}; creating new agent.`);
        const created = await client.conversationalAi.agents.create(body);
        agentId = created.agentId;
      }
    } else {
      try {
        const created = await client.conversationalAi.agents.create(body);
        agentId = created.agentId;
      } catch (err) {
        const isLiveModerated =
          err instanceof ElevenLabsError &&
          typeof err.body === "object" &&
          err.body !== null &&
          "detail" in err.body &&
          (err.body as { detail?: { status?: string } }).detail?.status === "voice_live_moderated_not_allowed";
        if (!isLiveModerated) throw err;
        const spec = VOICE_SPECS[scenario.id] ?? { gender: "female" };
        const all = await client.voices.getAll();
        const fallback = all.voices.find((v) => !usedVoices.has(v.voiceId) && v.labels?.gender === spec.gender) ?? all.voices[0];
        if (fallback === undefined) throw err;
        usedVoices.add(fallback.voiceId);
        const fallbackVoice: ChosenVoice = { voiceId: fallback.voiceId, voiceName: fallback.name ?? fallback.voiceId, source: "premade" };
        const created = await client.conversationalAi.agents.create(agentBody(scenario, fallbackVoice));
        agentId = created.agentId;
        voice.voiceId = fallbackVoice.voiceId;
        voice.voiceName = fallbackVoice.voiceName;
      }
      console.log(`Created ${atcAgentName(scenario.id)} (${agentId})`);
    }
    next[scenario.id] = { agentId, voiceId: voice.voiceId, voiceName: voice.voiceName };
  }
  writeFileSync(MAPPING_PATH, JSON.stringify(next, null, 2) + "\n", "utf8");
  console.log(`Wrote ${MAPPING_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
