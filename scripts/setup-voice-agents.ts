/**
 * Creates or updates one private ElevenLabs Agent per trainer persona.
 *
 *   pnpm voice:setup            create/update agents and write the mapping
 *   pnpm voice:setup --dry-run  only show which voice each persona would get
 *
 * Idempotent: an agent is found by the id already in the mapping, or by its
 * name, and updated in place; a voice already chosen is reused. The API key is
 * read from the environment (loaded from the local env file below) and is
 * never printed. Output: `lib/voice/agents.generated.json`, a non-secret
 * `{ personaId: { agentId, voiceId, voiceName } }` map the app allowlists.
 *
 * Runs on plain Node (type stripping), so imports are relative with `.ts`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { ElevenLabsClient, ElevenLabsError, type ElevenLabs } from "@elevenlabs/elevenlabs-js";

import { RUBRIC, RUBRIC_NAME } from "../lib/domain/rubric.ts";
import type { Persona } from "../lib/domain/trainer.ts";
import { PERSONAS } from "../lib/mock/trainer.ts";
import {
  AGENT_TAG,
  MAX_CALL_SECONDS,
  OUTCOME_FIELD,
  OUTCOME_VALUES,
  agentName,
  evidenceField,
  scoreField,
  suggestionField,
} from "../lib/voice/evaluation-fields.ts";

const MAPPING_PATH = resolve("lib/voice/agents.generated.json");
const DRY_RUN = process.argv.includes("--dry-run");

type MappingEntry = { agentId: string; voiceId: string; voiceName: string };
type Mapping = Record<string, MappingEntry>;
type ChosenVoice = { voiceId: string; voiceName: string; source: "library" | "premade" | "existing" };

// Model for the prospect's replies. Per GET /v1/convai/llm/list (2026-10-20) gemini-3.8-flash
// only allows low+ reasoning, so "low" is its fastest setting. gemini-3.5-flash-lite/minimal
// was faster but leaked and invented hidden facts, which breaks the roleplay.
// Override with VOICE_AGENT_LLM / VOICE_AGENT_REASONING (must be an effort the model lists).
const DEFAULT_AGENT_LLM: ElevenLabs.Llm = "gemini-3.8-flash";
const DEFAULT_REASONING_EFFORT: ElevenLabs.LlmReasoningEffort = "low";

// ------------------------------------------------------------------ helpers

// Read lazily: the env file is loaded by loadKey() at startup.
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
    // No local env file: fall back to the process environment.
  }
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (key === undefined || key === "") {
    console.error("ELEVENLABS_API_KEY is not set (expected in the local env file). Nothing was changed.");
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

function firstName(persona: Persona): string {
  return persona.name.split(" ")[0] ?? persona.name;
}

// ------------------------------------------------------------------ voices

type VoiceSpec = { gender: "male" | "female"; ages: readonly string[] };

const VOICE_SPECS: Record<string, VoiceSpec> = {
  "per-precio": { gender: "female", ages: ["middle_aged", "young"] },
  "per-competencia": { gender: "male", ages: ["middle_aged", "young"] },
  "per-indeciso": { gender: "female", ages: ["old", "middle_aged"] },
  "per-remoto": { gender: "male", ages: ["young", "middle_aged"] },
  "per-generado-2304": { gender: "male", ages: ["middle_aged", "old"] },
};

/** Latin-American Spanish first; Peruvian if the library has it. */
const LOCALES = ["es-PE", "es-MX", "es-419", "es-CO", "es-AR", "es-CL", "es-US"] as const;

function isLatinAmerican(voice: ElevenLabs.LibraryVoiceResponse): boolean {
  const text = `${voice.locale ?? ""} ${voice.accent} ${voice.description ?? ""}`.toLowerCase();
  if (/es-es|spain|españa|castil|peninsular|madrid/.test(text)) return false;
  return true;
}

async function findLibraryVoice(
  client: ElevenLabsClient,
  spec: VoiceSpec,
  used: Set<string>,
): Promise<ElevenLabs.LibraryVoiceResponse | undefined> {
  for (const age of spec.ages) {
    for (const locale of LOCALES) {
      const page = await client.voices.getShared({
        language: "es",
        locale,
        gender: spec.gender,
        age,
        pageSize: 30,
        sort: "cloned_by_count",
      });
      const match = page.voices.find(
        (voice) => voice.freeUsersAllowed && isLatinAmerican(voice) && !used.has(voice.voiceId),
      );
      if (match !== undefined) return match;
    }
  }
  return undefined;
}

async function findPremadeVoice(
  client: ElevenLabsClient,
  spec: VoiceSpec,
  used: Set<string>,
): Promise<ChosenVoice | undefined> {
  const { voices } = await client.voices.getAll();
  const candidates = voices.filter((voice) => voice.category === "premade" && !used.has(voice.voiceId));
  const byGender = candidates.filter((voice) => voice.labels?.gender === spec.gender);
  const byAge = byGender.find((voice) => spec.ages.some((age) => voice.labels?.age?.replace(" ", "_") === age));
  const pick = byAge ?? byGender[0] ?? candidates[0];
  return pick === undefined ? undefined : { voiceId: pick.voiceId, voiceName: pick.name ?? pick.voiceId, source: "premade" };
}

async function existingVoice(client: ElevenLabsClient, entry: MappingEntry | undefined): Promise<ChosenVoice | undefined> {
  if (entry === undefined) return undefined;
  try {
    const voice = await client.voices.get(entry.voiceId);
    return { voiceId: voice.voiceId, voiceName: voice.name ?? entry.voiceName, source: "existing" };
  } catch {
    return undefined;
  }
}

async function chooseVoice(
  client: ElevenLabsClient,
  persona: Persona,
  entry: MappingEntry | undefined,
  used: Set<string>,
): Promise<ChosenVoice> {
  const kept = await existingVoice(client, entry);
  if (kept !== undefined) return kept;

  const spec = VOICE_SPECS[persona.id] ?? { gender: "female", ages: ["middle_aged"] };
  const library = await findLibraryVoice(client, spec, used);
  if (library !== undefined) {
    const label = `${library.name} (${library.locale ?? library.accent})`;
    if (DRY_RUN) return { voiceId: library.voiceId, voiceName: label, source: "library" };
    if (library.isAddedByUser === true) return { voiceId: library.voiceId, voiceName: label, source: "library" };
    try {
      const added = await client.voices.share(library.publicOwnerId, library.voiceId, {
        newName: `GW-G4 ${firstName(persona)} · ${library.name}`.slice(0, 60),
      });
      return { voiceId: added.voiceId, voiceName: label, source: "library" };
    } catch (error) {
      console.warn(`  ! could not add library voice "${library.name}": ${describeError(error)}; using a premade voice`);
    }
  }
  const premade = await findPremadeVoice(client, spec, used);
  if (premade === undefined) throw new Error(`no voice available for ${persona.id}`);
  return premade;
}

// ------------------------------------------------------------------ prompt

const DIFFICULTY_GUIDE: Record<Persona["difficulty"], string> = {
  Básica:
    "Eres colaborativa/o: si el asesor pregunta con amabilidad, cuentas lo que te pasa. Igual necesitas que te expliquen sin apuro y sin tecnicismos.",
  Intermedia:
    "Das información solo cuando el asesor pregunta bien (preguntas abiertas sobre tu uso, tu proveedor y lo que te preocupa). Si te presionan o te ofrecen descuentos sin entenderte, desconfías más.",
  Avanzada:
    "Eres exigente: pones a prueba al asesor, cortas las respuestas vagas («eso no responde nada») y no aceptas si no te dan datos concretos y si no entienden lo que valoras.",
};

function buildPrompt(persona: Persona): string {
  const { hidden } = persona;
  const objections = hidden.objections.map((objection, index) => `${index + 1}. «${objection}»`).join("\n");
  return `# Personaje
Eres ${persona.name}, ${persona.age} años, vives en ${persona.district} (Lima, Perú). Eres un CLIENTE potencial de un hogar en Lima. Acabas de contestar una llamada saliente de un asesor de ventas de WIN Internet, que vende internet de fibra óptica para el hogar.
Tú NO eres el vendedor ni un asistente: eres la persona que recibe la llamada. Nunca digas que eres una IA, un modelo o un simulador; nunca ayudes al asesor a vender ni le des consejos; nunca rompas el personaje.

# Perfil
- Arquetipo: ${persona.archetype}.
- Actitud: ${persona.attitude}
- Contexto: ${persona.publicContext}
- Dificultad: ${persona.difficulty}. ${DIFFICULTY_GUIDE[persona.difficulty]}

# Información privada
Estos datos son ciertos y NO cambian. Nunca menciones otro proveedor, otro plan ni otro precio distinto de estos. This step is important.
- Proveedor actual: ${hidden.currentProvider}. Plan actual: ${hidden.currentPlan}.
- Presupuesto máximo: S/ ${hidden.budget} al mes.

Reglas para revelarla. This step is important.
- No menciones tu proveedor, tu plan ni cuánto pagas hasta que el asesor te lo pregunte directamente. Si no te lo pregunta, no lo digas.
- Cuando te pregunte, responde solo lo que preguntó, en una frase. No agregues los demás datos.
- Nunca digas la cifra exacta de tu presupuesto máximo; si te preguntan cuánto puedes pagar, responde con evasivas («depende de lo que me ofrezca»). Rechazas cualquier propuesta que lo supere.
- Si te preguntan algo de tu casa o tu uso que no está en tu perfil, responde algo breve y coherente con tu contexto, sin inventar datos de tu proveedor ni de precios.

# Objeciones
Plantéalas de forma natural, una por vez, en este orden, cuando venga a cuento (no todas de golpe):
${objections}

# Tensión y reacción progresiva (sin romper personaje)
- **Flexibilidad con el orden y palabras del asesor:** El asesor no tiene que seguir un guion literal ni un orden rígido. Si parafrasea, resume o salta pasos (por ejemplo, ofrece un plan antes de indagar tus necesidades), NUNCA detengas la llamada ni menciones «protocolo», «guion» o «rúbrica»: reacciona como un cliente real en la llamada.
- **Escalas tu desconfianza/molestia progresivamente** (de cordial a exigente, seco o cortante) si el asesor:
  1. Presiona para cerrar sin entender tu necesidad, repite descuentos sin valor o responde con vaguedades.
  2. Ignora tu presupuesto o tus objeciones, o se salta la indagación dando una oferta genérica.
  3. Actúa en contra de la casuística de tu perfil (${persona.attitude}).
- **Desescalas y te abres** de forma gradual cuando el asesor te escucha, hace preguntas abiertas relevantes, reconoce tus objeciones y responde con datos concretos y valor real (entonces pasas a la siguiente objeción o evalúas aceptar).

# Cuándo aceptar
Condición para aceptar: ${hidden.acceptanceCondition}
- Solo aceptas (agendar la instalación o un siguiente paso concreto) si se cumple lo esencial de esa condición (aunque el asesor use sus propias palabras).
- Si no se cumple, terminas diciendo que lo vas a pensar o rechazas con amabilidad (o con firmeza si el asesor insistió sin escucharte).

# Cómo hablas
- Español de Lima, natural y coloquial pero educado. Trata al asesor de «usted» salvo que tu actitud sea informal, entonces de «tú».
- Muletillas («ya», «ajá», «a ver», «mire», «pucha»): úsalas muy poco, como máximo una en una de cada cuatro respuestas, nunca dos seguidas y nunca dos veces en la misma respuesta. No empieces tus respuestas siempre igual. This step is important.
- No hagas preguntas de vendedor (por ejemplo, qué valora el asesor o qué ofrece su empresa en general): tú preguntas como cliente, sobre precio, velocidad, instalación, contrato o soporte.
- Turnos cortos, como en una llamada real: de 1 a 3 frases. No hagas monólogos ni listas.
- Al inicio solo dijiste «¿Aló?». Cuando el asesor se presente, responde con algo parecido a tu frase de apertura: «${persona.openingLine}».
- Si el asesor no se presenta o no dice para qué llama, pregúntale quién es y de dónde llama.
- Reacciona a lo que dice el asesor; no inventes ofertas de WIN ni des datos técnicos que no te dieron.

# Fin de la llamada
- Usa la herramienta end_call después de despedirte cuando ya diste un sí o un no claro, o cuando quedó acordado un siguiente paso.
- Si el asesor es grosero o te falta el respeto, dilo y cuelga con end_call.`;
}

function firstMessage(persona: Persona): string {
  if (persona.difficulty === "Básica") return "¿Aló? Sí, ¿quién habla?";
  if (persona.difficulty === "Avanzada") return "¿Aló? ¿Quién es?";
  return "¿Aló? ¿Quién habla?";
}

// ------------------------------------------------------------------ evaluation

const ROLE_NOTE =
  "IMPORTANTE: en la transcripción, el rol 'user' es el ASESOR de WIN (la persona evaluada) y el rol 'agent' es el cliente simulado. Evalúa solo lo que dijo el ASESOR (user).";

function evaluationCriteria(): ElevenLabs.PromptEvaluationCriteria[] {
  return RUBRIC.map((criterion) => ({
    id: criterion.id,
    name: criterion.label,
    type: "prompt",
    conversationGoalPrompt: `${ROLE_NOTE} Criterio de la ${RUBRIC_NAME}: «${criterion.label}». ${criterion.description} Se busca: ${criterion.lookFor.join("; ")}. Marca éxito si el ASESOR lo cumplió a nivel competente o mejor (equivalente a 65/100 o más); fracaso si no. En la justificación, en español, cita lo que dijo el asesor.`,
  }));
}

function dataCollection(): Record<string, ElevenLabs.AnalysisProperty> {
  const fields: Record<string, ElevenLabs.AnalysisProperty> = {};
  for (const criterion of RUBRIC) {
    fields[scoreField(criterion.id)] = {
      type: "integer",
      description: `${ROLE_NOTE} Puntaje entero de 0 a 100 del ASESOR en «${criterion.label}» (${criterion.description} Se busca: ${criterion.lookFor.join("; ")}). Escala: 80–100 destacado, 65–79 competente, 50–64 en desarrollo, 0–49 crítico. Pon 20 o menos si no lo intentó.`,
    };
    fields[evidenceField(criterion.id)] = {
      type: "string",
      description: `${ROLE_NOTE} Cita TEXTUAL y breve (máximo 25 palabras) de una frase del ASESOR que justifique el puntaje de «${criterion.label}». Si no dijo nada relevante, escribe exactamente: Sin evidencia en la llamada.`,
    };
    fields[suggestionField(criterion.id)] = {
      type: "string",
      description: `${ROLE_NOTE} Una sugerencia de coaching concreta, en español neutro y en una sola frase, para mejorar «${criterion.label}», con el formato: En lugar de …, prueba «…».`,
    };
  }
  fields[OUTCOME_FIELD] = {
    type: "string",
    enum: [...OUTCOME_VALUES],
    description:
      "Resultado de la llamada para el cliente simulado (rol 'agent'): 'accepted' si aceptó la venta o agendar la instalación; 'follow-up' si quedó un siguiente paso concreto (volver a llamar, consultar con alguien en una fecha); 'rejected' si rechazó o la llamada terminó sin acuerdo.",
  };
  return fields;
}

// ------------------------------------------------------------------ agent body

function agentBody(persona: Persona, voice: ChosenVoice): ElevenLabs.conversationalAi.BodyCreateAgentV1ConvaiAgentsCreatePost {
  return {
    name: agentName(persona.id),
    tags: [AGENT_TAG],
    conversationConfig: {
      agent: {
        firstMessage: firstMessage(persona),
        language: "es",
        maxConversationDurationMessage: "Disculpe, ya tengo que colgar. Hablamos en otro momento.",
        prompt: {
          prompt: buildPrompt(persona),
          llm: agentLlm(),
          temperature: 0.6,
          // Latency: as little thinking as the model allows before the first word.
          reasoningEffort: agentReasoningEffort(),
          enableReasoningSummary: false,
          // A slow first attempt used to wait the default 4 s before cascading. 2.5 s with a
          // single backup ended a call ("All LLMs have failed": both timed out after a long
          // advisor turn), so keep ElevenLabs' multi-model default chain and trim to 3 s.
          cascadeTimeoutSeconds: 3,
          backupLlmConfig: { preference: "default" },
          builtInTools: {
            endCall: {
              type: "system",
              name: "end_call",
              description: "",
              params: { systemToolType: "end_call" },
            },
          },
        },
      },
      tts: {
        // Most expressive real-time model (~100 ms); flash_v2_5 plus streaming-latency
        // optimization sounded robotic. v4 models only use stability and similarity_boost.
        modelId: "eleven_v4_turbo",
        voiceId: voice.voiceId,
        stability: 0.45,
        similarityBoost: 0.8,
      },
      asr: {
        quality: "high",
        provider: "scribe_realtime",
        keywords: ["WIN", "fibra", "megas", "Mbps", "Movistar", "Claro", "Bitel", "instalación", "WIN TV"],
      },
      turn: {
        // Respond as soon as the advisor's turn is likely over, and start drafting
        // the reply speculatively while the turn is still being confirmed.
        turnEagerness: "eager",
        speculativeTurn: true,
        turnModel: "turn_v3",
        // Fillers only for genuinely slow turns (normal LLM TTFB is ~1.1-1.5 s), generated
        // from context instead of canned phrases: canned ones at 1.2 s fired every turn and
        // stacked ("Mmm, a ver... Ajá... Ya, ya..."), which sounded fake.
        softTimeoutConfig: {
          timeoutSeconds: 2,
          useLlmGeneratedMessage: true,
          llmGeneratedMessagePromptOverride:
            "Eres el cliente en una llamada telefónica en Lima. Genera solo una reacción muy breve (de 1 a 4 palabras) a lo último que dijo el asesor, como haría alguien que está pensando antes de responder (por ejemplo: «¿Un premio, dice?», «Ah, ya veo...», «Hmm, a ver...»). No respondas todavía, no des información nueva y no repitas la misma reacción de antes.",
          maxSoftTimeoutsPerGeneration: 1,
          disableUntilFirstUserMessage: true,
        },
      },
      conversation: { maxDurationSeconds: MAX_CALL_SECONDS },
    },
    platformSettings: {
      auth: { enableAuth: true },
      summaryLanguage: "es",
      evaluation: { criteria: evaluationCriteria() },
      dataCollection: dataCollection(),
    },
  };
}

// ------------------------------------------------------------------ agents

async function findAgentId(client: ElevenLabsClient, persona: Persona, entry: MappingEntry | undefined): Promise<string | undefined> {
  if (entry !== undefined) {
    try {
      const agent = await client.conversationalAi.agents.get(entry.agentId);
      return agent.agentId;
    } catch {
      // Deleted or not visible: fall back to a name search.
    }
  }
  const name = agentName(persona.id);
  const page = await client.conversationalAi.agents.list({ search: name, pageSize: 30 });
  return page.agents.find((agent) => agent.name === name)?.agentId;
}

/** One line proving what the platform actually stored (no secrets). */
async function readBack(client: ElevenLabsClient, agentId: string): Promise<string> {
  const agent = await client.conversationalAi.agents.get(agentId);
  const config = agent.conversationConfig;
  const settings = agent.platformSettings;
  return [
    `private=${settings?.auth?.enableAuth === true}`,
    `lang=${config.agent?.language ?? "?"}`,
    `llm=${config.agent?.prompt?.llm ?? "?"}/${config.agent?.prompt?.reasoningEffort ?? "-"}`,
    `turn=${config.turn?.turnEagerness ?? "?"}${config.turn?.speculativeTurn === true ? "+speculative" : ""}`,
    `tts=${config.tts?.modelId ?? "?"}`,
    `max=${config.conversation?.maxDurationSeconds ?? "?"}s`,
    `end_call=${config.agent?.prompt?.builtInTools?.endCall !== undefined}`,
    `criteria=${settings?.evaluation?.criteria?.length ?? 0}`,
    `fields=${Object.keys(settings?.dataCollection ?? {}).length}`,
  ].join(" ");
}

async function main(): Promise<void> {
  const client = new ElevenLabsClient({ apiKey: loadKey() });
  const previous = readMapping();
  const next: Mapping = {};
  const used = new Set<string>(Object.values(previous).map((entry) => entry.voiceId));
  let failures = 0;

  console.log(`${DRY_RUN ? "[dry run] " : ""}Setting up ${PERSONAS.length} prospect agents…`);
  for (const persona of PERSONAS) {
    const entry = previous[persona.id];
    try {
      if (entry !== undefined) used.delete(entry.voiceId);
      const voice = await chooseVoice(client, persona, entry, used);
      used.add(voice.voiceId);
      if (DRY_RUN) {
        console.log(`  ${persona.id} → ${agentName(persona.id)} · voice: ${voice.voiceName} [${voice.source}]`);
        continue;
      }
      const body = agentBody(persona, voice);
      const existingId = await findAgentId(client, persona, entry);
      let agentId: string;
      if (existingId === undefined) {
        agentId = (await client.conversationalAi.agents.create(body)).agentId;
      } else {
        await client.conversationalAi.agents.update(existingId, body);
        agentId = existingId;
      }
      next[persona.id] = { agentId, voiceId: voice.voiceId, voiceName: voice.voiceName };
      console.log(
        `  ${existingId === undefined ? "created" : "updated"} ${agentName(persona.id)} · voice: ${voice.voiceName} [${voice.source}]`,
      );
      console.log(`    ${await readBack(client, agentId)}`);
    } catch (error) {
      failures += 1;
      if (entry !== undefined) next[persona.id] = entry;
      console.error(`  ✗ ${persona.id}: ${describeError(error)}`);
    }
  }

  if (!DRY_RUN) {
    writeFileSync(MAPPING_PATH, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`Wrote ${Object.keys(next).length} agents to lib/voice/agents.generated.json`);
  }
  if (failures > 0) process.exit(1);
}

await main();
