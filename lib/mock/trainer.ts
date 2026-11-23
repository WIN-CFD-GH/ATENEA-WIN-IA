import type { CriterionScore, RubricCriterionId } from "@/lib/domain/rubric";
import type { Persona, PracticeSession, PracticeTurn } from "@/lib/domain/trainer";

/** Personas of the roleplay trainer and seeded practice sessions (simulated). */

export const PERSONAS: readonly Persona[] = [
  {
    id: "per-precio",
    name: "Marisol Huanca",
    archetype: "Sensible al precio",
    age: 41,
    district: "San Juan de Lurigancho",
    difficulty: "Intermedia",
    attitude: "Cordial pero desconfiada; compara todo con lo que paga hoy y sospecha de las promociones.",
    publicContext:
      "Llenó el formulario de la campaña “Precio Imbatible”. Tiene internet con otro operador. Vive con su esposo y dos hijos en edad escolar.",
    openingLine: "Aló, sí, vi su anuncio de 69 soles, pero seguro después sube, ¿no?",
    hidden: {
      budget: 80,
      currentProvider: "Claro",
      currentPlan: "100 Mbps a S/ 89 al mes",
      objections: [
        "Después del sexto mes seguro sube el precio.",
        "La instalación seguro la cobran aparte.",
        "Mi cuñado tuvo WIN y se le caía.",
      ],
      acceptanceCondition:
        "Que el asesor compare el costo total del año con lo que paga hoy y confirme por escrito que la instalación no tiene costo.",
    },
    focusCriteria: ["objections", "offer"],
  },
  {
    id: "per-competencia",
    name: "Fernando Aguirre",
    archetype: "Viene de la competencia",
    age: 36,
    district: "Los Olivos",
    difficulty: "Avanzada",
    attitude: "Seguro de sí mismo, conoce de tecnología y pone a prueba al asesor. Se molesta si hablan mal de su operador.",
    publicContext:
      "Cliente de otro operador desde hace 5 años. Escribió por WhatsApp preguntando si WIN es “fibra de verdad”.",
    openingLine: "Mira, yo tengo Movistar hace años y no me va mal. Convénceme de por qué me cambiaría.",
    hidden: {
      budget: 150,
      currentProvider: "Movistar",
      currentPlan: "200 Mbps + Movistar TV a S/ 165 al mes",
      objections: [
        "Si llamo a retención, Movistar me mejora la oferta.",
        "No quiero perder los partidos de fútbol.",
        "¿WIN tiene soporte de verdad o es un call center más?",
      ],
      acceptanceCondition:
        "Que el asesor pregunte qué valora del servicio actual, ofrezca Fibra 1000 + WIN TV con los partidos y no hable mal de Movistar.",
    },
    focusCriteria: ["discovery", "objections", "empathy"],
  },
  {
    id: "per-indeciso",
    name: "Gladys Romero",
    archetype: "Indeciso",
    age: 58,
    district: "Chorrillos",
    difficulty: "Básica",
    attitude: "Amable y conversadora; evita decidir y responde “lo voy a pensar” ante cualquier presión.",
    publicContext: "Consultó cobertura en la web. Vive con su hija, que trabaja desde casa.",
    openingLine: "Hola, joven, mi hija me dijo que consulte, pero yo no entiendo mucho de esto…",
    hidden: {
      budget: 90,
      currentProvider: "Bitel",
      currentPlan: "Módem 4G a S/ 70 al mes",
      objections: [
        "Lo tengo que consultar con mi hija.",
        "No sé si voy a saber usarlo.",
        "Lo voy a pensar.",
      ],
      acceptanceCondition:
        "Que el asesor incluya a la hija (o agende una hora con ella) y explique la instalación paso a paso, sin apurarla.",
    },
    focusCriteria: ["closing", "empathy", "discovery"],
  },
  {
    id: "per-remoto",
    name: "Andrés Valdivia",
    archetype: "Profesional remoto que exige velocidad",
    age: 31,
    district: "Santiago de Surco",
    difficulty: "Avanzada",
    attitude: "Directo y con poco tiempo; interrumpe si la respuesta es vaga y pide datos técnicos concretos.",
    publicContext:
      "Desarrollador de software para una empresa extranjera. Llegó por Google buscando “fibra simétrica Lima”.",
    openingLine: "Tengo cinco minutos. Necesito saber latencia, subida real y qué pasa si se cae en horario de trabajo.",
    hidden: {
      budget: 160,
      currentProvider: "Claro",
      currentPlan: "500 Mbps asimétrico a S/ 149 al mes",
      objections: [
        "La subida real nunca es la que anuncian.",
        "Si se cae, ¿en cuánto tiempo lo arreglan?",
        "No quiero un contrato largo.",
      ],
      acceptanceCondition:
        "Datos concretos (subida simétrica, soporte 24/7 con visita sin costo) y una propuesta de IP fija; rechaza respuestas vagas.",
    },
    focusCriteria: ["offer", "coverage", "objections"],
  },
  {
    id: "per-generado-2304",
    name: "Ricardo B.",
    archetype: "Decide en pareja (generado desde llamada perdida)",
    age: 45,
    district: "La Molina",
    difficulty: "Intermedia",
    attitude: "Interesado y educado, pero no decide solo; su esposa teme quedarse sin internet el día del cambio.",
    publicContext:
      "Consultó por 600 Mbps en la web. Hoy tiene 100 Mbps con otro operador y su esposa edita videos desde casa.",
    openingLine: "Sí, consulté hace un rato. Me interesa, pero no sé si es el momento de cambiar.",
    hidden: {
      budget: 105,
      currentProvider: "Movistar",
      currentPlan: "100 Mbps a S/ 115 al mes",
      objections: [
        "Lo tengo que consultar con mi esposa.",
        "Mi esposa no puede quedarse sin internet el día del cambio.",
        "Lo voy a pensar.",
      ],
      acceptanceCondition:
        "Que el asesor proponga una llamada con la esposa a una hora concreta y garantice que el servicio actual sigue activo hasta la instalación.",
    },
    focusCriteria: ["closing", "objections"],
    sourceCallId: "CL-2304",
  },
];

export const PERSONA_BY_ID: Record<string, Persona> = Object.fromEntries(PERSONAS.map((p) => [p.id, p]));

function c(criterionId: RubricCriterionId, score: number, evidence: string, suggestion: string): CriterionScore {
  return { criterionId, score, evidence, suggestion };
}

// ---------------------------------------------------------------- PS-901
const PT901: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Buenas tardes, ¿señora Marisol? Le saluda Diego Salazar, de WIN Internet. La llamo por el formulario de la promoción, ¿tiene unos minutos?" },
  { at: 9, speaker: "persona", text: "Aló, sí, vi su anuncio de 69 soles, pero seguro después sube, ¿no?" },
  { at: 15, speaker: "advisor", text: "Sí, después de seis meses pasa a 79. ¿Cuánto paga hoy por su internet?" },
  { at: 22, speaker: "persona", text: "89 con Claro, por 100 megas." },
  { at: 26, speaker: "advisor", text: "¿Y cómo lo usan en casa?" },
  { at: 30, speaker: "persona", text: "Mis hijos para el colegio y mi esposo ve fútbol. A veces se traba." },
  { at: 37, speaker: "advisor", text: "Con 300 megas tendría tres veces la velocidad y pagaría menos: 69 los primeros seis meses y 79 después, siempre por debajo de los 89 que paga hoy." },
  { at: 50, speaker: "persona", text: "Ya, pero la instalación seguro la cobran aparte." },
  { at: 54, speaker: "advisor", text: "No, la instalación es gratis." },
  { at: 57, speaker: "persona", text: "Mi cuñado tuvo WIN y se le caía." },
  { at: 61, speaker: "advisor", text: "Puede ser, pero ahora la red está mejor. Le puedo dar un descuento si se decide hoy." },
  { at: 68, speaker: "persona", text: "Mmm… mándeme todo por escrito y lo veo con mi esposo." },
  { at: 73, speaker: "advisor", text: "Ya, le envío por WhatsApp. ¿Le llamo mañana a esta hora?" },
  { at: 78, speaker: "persona", text: "Ya, mañana." },
];

// ---------------------------------------------------------------- PS-902
const PT902: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Hola, Fernando, soy Carlos Quispe, de WIN. Gracias por escribirnos. ¿Tienes unos minutos para ver si te conviene o no el cambio?" },
  { at: 8, speaker: "persona", text: "Mira, yo tengo Movistar hace años y no me va mal. Convénceme de por qué me cambiaría." },
  { at: 15, speaker: "advisor", text: "Justo, no te voy a pedir que te cambies si no te conviene. ¿Qué es lo que más valoras de tu servicio actual y qué mejorarías?" },
  { at: 24, speaker: "persona", text: "Valoro los partidos de fútbol en la tele. Mejoraría la subida; juego en línea y a veces hago streams." },
  { at: 33, speaker: "advisor", text: "Entonces dos cosas: fútbol y subida. WIN Fibra 1000 es simétrica, sube a 1000 igual que baja, y con WIN TV tienes los partidos en la misma factura." },
  { at: 46, speaker: "persona", text: "Si llamo a retención, Movistar me mejora la oferta." },
  { at: 51, speaker: "advisor", text: "Es posible, y está bien que lo consideres. La diferencia es técnica: aunque te suban los megas, la subida no va a ser simétrica. ¿Para tus streams qué te importa más, bajada o subida?" },
  { at: 64, speaker: "persona", text: "La subida, obvio." },
  { at: 67, speaker: "advisor", text: "Por eso te lo propongo. Y el precio, 129 los primeros seis meses, queda por debajo de los 165 que pagas hoy con TV." },
  { at: 77, speaker: "persona", text: "¿Y el soporte? ¿Es un call center más?" },
  { at: 81, speaker: "advisor", text: "Tienes soporte 24/7 por WhatsApp y, si es falla técnica, la visita no tiene costo. ¿Te parece si agendamos la instalación para el sábado y mantienes Movistar hasta que veas que todo funciona?" },
  { at: 95, speaker: "persona", text: "Ya, me convenciste. Agéndalo." },
];

// ---------------------------------------------------------------- PS-903
const PT903: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Buenos días, Andrés. Soy Jorge Mendoza, de WIN Internet." },
  { at: 5, speaker: "persona", text: "Tengo cinco minutos. Necesito saber latencia, subida real y qué pasa si se cae en horario de trabajo." },
  { at: 12, speaker: "advisor", text: "Claro, nuestro plan de 1000 megas es el más rápido, es fibra óptica de última generación." },
  { at: 19, speaker: "persona", text: "Eso no responde nada. ¿Cuánto es la subida?" },
  { at: 23, speaker: "advisor", text: "Es simétrica, 1000 de subida y 1000 de bajada." },
  { at: 28, speaker: "persona", text: "La subida real nunca es la que anuncian." },
  { at: 32, speaker: "advisor", text: "Bueno, depende del WiFi. Por cable debería llegar bien." },
  { at: 38, speaker: "persona", text: "¿Y si se cae? ¿En cuánto tiempo lo arreglan?" },
  { at: 42, speaker: "advisor", text: "Tenemos soporte técnico, se comunica y lo atienden." },
  { at: 47, speaker: "persona", text: "Muy vago. ¿Y el contrato es largo?" },
  { at: 51, speaker: "advisor", text: "Es de seis meses, pero vale la pena. ¿Le agendo la instalación?" },
  { at: 57, speaker: "persona", text: "No, prefiero seguir buscando. Gracias." },
];

// ---------------------------------------------------------------- PS-904
const PT904: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Buenas noches, ¿señor Ricardo? Le habla Katherine Rojas, de WIN Internet, por su consulta de 600 megas." },
  { at: 7, speaker: "persona", text: "Sí, consulté hace un rato. Me interesa, pero no sé si es el momento de cambiar." },
  { at: 13, speaker: "advisor", text: "Entiendo. Para ver si le conviene, ¿quiénes usan internet en casa y quién participa en la decisión?" },
  { at: 21, speaker: "persona", text: "Mi esposa trabaja editando videos y lo tengo que consultar con ella." },
  { at: 27, speaker: "advisor", text: "Tiene todo el sentido, ella es la que más lo usa. ¿Qué cree que sería lo primero que ella preguntaría?" },
  { at: 34, speaker: "persona", text: "Que no puede quedarse sin internet el día del cambio." },
  { at: 39, speaker: "advisor", text: "Esa duda se la resuelvo ahora: su servicio actual sigue funcionando hasta que el técnico deja WIN instalado y probado. No hay un día sin internet." },
  { at: 50, speaker: "persona", text: "Ah, eso la va a tranquilizar. Igual lo voy a pensar." },
  { at: 54, speaker: "advisor", text: "Claro. ¿Le parece si mañana a las 7:30, cuando estén los dos, los llamo cinco minutos y ella me hace todas las preguntas?" },
  { at: 63, speaker: "persona", text: "Mmm, ya, mañana a las 7:30 está bien." },
  { at: 67, speaker: "advisor", text: "Perfecto, le dejo separada la instalación para el sábado sin compromiso; si no les convence, se libera." },
  { at: 75, speaker: "persona", text: "Ya, me parece justo." },
];

// ---------------------------------------------------------------- PS-905
const PT905: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Buenos días, ¿señora Gladys? Soy Andrea, de WIN. Le llamo por su consulta de cobertura." },
  { at: 7, speaker: "persona", text: "Hola, joven, mi hija me dijo que consulte, pero yo no entiendo mucho de esto…" },
  { at: 13, speaker: "advisor", text: "No se preocupe. Tenemos el plan de 300 megas a 69 soles, es muy bueno." },
  { at: 20, speaker: "persona", text: "Ah… ¿y eso qué es, 300 megas?" },
  { at: 24, speaker: "advisor", text: "Es la velocidad. Con eso su hija puede trabajar tranquila." },
  { at: 30, speaker: "persona", text: "Ella sí trabaja todo el día en la computadora. Ahorita usamos un módem de chip." },
  { at: 37, speaker: "advisor", text: "Con fibra ya no se le va a cortar como con el chip. ¿Le agendo la instalación?" },
  { at: 43, speaker: "persona", text: "Lo tengo que consultar con mi hija." },
  { at: 47, speaker: "advisor", text: "Claro, señora. Consúltelo y nos llama." },
  { at: 51, speaker: "persona", text: "Ya, lo voy a pensar, joven. Gracias." },
];

export const PRACTICE_SESSIONS: readonly PracticeSession[] = [
  {
    id: "PS-901",
    personaId: "per-precio",
    advisorId: "adv-06",
    dateLabel: "Vie 16 oct · 09:10",
    durationSec: 412,
    outcome: "follow-up",
    transcript: PT901,
    evaluation: [
      c("opening", 78, "Le saluda Diego Salazar, de WIN Internet. La llamo por el formulario de la promoción, ¿tiene unos minutos?", "Mejoraste respecto a tus llamadas reales: ya te presentas con nombre y empresa."),
      c("discovery", 58, "¿Y cómo lo usan en casa?", "Buen intento. Profundiza: “¿cuántos se conectan a la vez y cuándo se traba?”."),
      c("coverage", 52, "Con 300 megas tendría tres veces la velocidad y pagaría menos…", "No validaste la dirección. Hazlo antes de hablar de instalación."),
      c("offer", 72, "Pagaría menos: 69 los primeros seis meses y 79 después, siempre por debajo de los 89 que paga hoy.", "Bien comparado con su gasto actual. Suma el total anual para que lo vea más claro."),
      c("objections", 46, "Puede ser, pero ahora la red está mejor. Le puedo dar un descuento si se decide hoy.", "En lugar de ofrecer descuento ante “se le caía”, prueba “¿qué le pasaba exactamente? Le explico qué cambió”."),
      c("closing", 64, "Ya, le envío por WhatsApp. ¿Le llamo mañana a esta hora?", "Buen avance: dejaste fecha de recontacto. Ahora intenta proponer dos fechas de instalación."),
      c("empathy", 66, "Sí, después de seis meses pasa a 79.", "Respondiste con transparencia. Valida la desconfianza antes: “entiendo que quiera saber el precio real”."),
    ],
    improvements: [
      { instead: "“Le puedo dar un descuento si se decide hoy.”", tryThis: "“¿Qué le pasaba a su cuñado exactamente? Le explico qué cambió desde entonces.”" },
      { instead: "“No, la instalación es gratis.”", tryThis: "“La instalación no tiene costo y se lo dejo por escrito en el WhatsApp de confirmación.”" },
      { instead: "Hablar del plan sin validar la dirección.", tryThis: "“Antes de seguir, ¿me confirma su dirección para validar la fibra?”" },
    ],
  },
  {
    id: "PS-902",
    personaId: "per-competencia",
    advisorId: "adv-02",
    dateLabel: "Mié 14 oct · 17:30",
    durationSec: 388,
    outcome: "accepted",
    transcript: PT902,
    evaluation: [
      c("opening", 86, "¿Tienes unos minutos para ver si te conviene o no el cambio?", "Apertura que baja la defensa del cliente. Muy bien."),
      c("discovery", 88, "¿Qué es lo que más valoras de tu servicio actual y qué mejorarías?", "Excelente pregunta frente a un cliente de la competencia."),
      c("coverage", 72, "WIN Fibra 1000 es simétrica, sube a 1000 igual que baja…", "No confirmaste la dirección. Hazlo antes de agendar."),
      c("offer", 88, "Con WIN TV tienes los partidos en la misma factura.", "Beneficios conectados a lo que valora: fútbol y subida."),
      c("objections", 86, "Es posible, y está bien que lo consideres. La diferencia es técnica…", "Modelo de respuesta: valida sin hablar mal del competidor y diferencia con valor."),
      c("closing", 84, "¿Te parece si agendamos la instalación para el sábado y mantienes Movistar hasta que veas que todo funciona?", "Cierre que reduce el riesgo percibido. Muy bien."),
      c("empathy", 84, "Justo, no te voy a pedir que te cambies si no te conviene.", "Tono seguro y respetuoso."),
    ],
    improvements: [
      { instead: "Agendar sin validar la dirección.", tryThis: "“Confírmame tu dirección y te reservo el sábado en la mañana.”" },
      { instead: "“129 los primeros seis meses…”", tryThis: "“Son 36 soles menos al mes que hoy, más de 400 soles al año.”" },
    ],
  },
  {
    id: "PS-903",
    personaId: "per-remoto",
    advisorId: "adv-04",
    dateLabel: "Jue 15 oct · 08:45",
    durationSec: 241,
    outcome: "rejected",
    transcript: PT903,
    evaluation: [
      c("opening", 72, "Buenos días, Andrés. Soy Jorge Mendoza, de WIN Internet.", "Agrega el motivo y el permiso: “vi que buscó fibra simétrica, ¿tiene dos minutos?”."),
      c("discovery", 40, "Claro, nuestro plan de 1000 megas es el más rápido, es fibra óptica de última generación.", "En lugar de presentar el plan, prueba “¿qué hace en horario de trabajo que necesita esa subida?”."),
      c("coverage", 62, "Bueno, depende del WiFi. Por cable debería llegar bien.", "Explica con seguridad: “por cable la subida es simétrica; por WiFi 6 con Mesh, más de 600”."),
      c("offer", 56, "Es simétrica, 1000 de subida y 1000 de bajada.", "Dato correcto, pero conéctalo a su trabajo y propón IP fija."),
      c("objections", 44, "Tenemos soporte técnico, se comunica y lo atienden.", "En lugar de una respuesta vaga, prueba “soporte 24/7 y visita técnica sin costo en menos de 24 horas”."),
      c("closing", 48, "Es de seis meses, pero vale la pena. ¿Le agendo la instalación?", "Pide el cierre después de resolver las objeciones, no antes."),
      c("empathy", 62, "Claro, nuestro plan de 1000 megas es el más rápido…", "Adapta tu ritmo: es un cliente técnico y con poco tiempo; responde corto y con datos."),
    ],
    improvements: [
      { instead: "“Es fibra óptica de última generación.”", tryThis: "“Subida simétrica de 1000 Mbps por cable: sube un build de 2 GB en segundos.”" },
      { instead: "“Se comunica y lo atienden.”", tryThis: "“Soporte 24/7 por WhatsApp y visita sin costo; además, IP fija opcional para su VPN.”" },
      { instead: "Pedir la instalación con objeciones abiertas.", tryThis: "“¿Le queda alguna duda técnica antes de reservar la instalación?”" },
    ],
  },
  {
    id: "PS-904",
    personaId: "per-generado-2304",
    advisorId: "adv-07",
    dateLabel: "Lun 19 oct · 09:20",
    durationSec: 296,
    outcome: "accepted",
    transcript: PT904,
    evaluation: [
      c("opening", 86, "Le habla Katherine Rojas, de WIN Internet, por su consulta de 600 megas.", "Apertura completa, igual que en tus llamadas reales."),
      c("discovery", 84, "¿Quiénes usan internet en casa y quién participa en la decisión?", "Aplicaste la mejora: preguntaste quién decide desde el inicio."),
      c("coverage", 70, "Su servicio actual sigue funcionando hasta que el técnico deja WIN instalado y probado.", "Confirma también la dirección antes de separar la instalación."),
      c("offer", 78, "No hay un día sin internet.", "Conecta el beneficio de 600 Mbps con la edición de videos de su esposa."),
      c("objections", 84, "¿Qué cree que sería lo primero que ella preguntaría?", "Excelente: anticipas la objeción de la esposa y la resuelves en la llamada."),
      c("closing", 82, "¿Le parece si mañana a las 7:30, cuando estén los dos, los llamo cinco minutos…?", "Gran mejora vs. la llamada real CL-2304: fecha concreta e instalación separada."),
      c("empathy", 86, "Tiene todo el sentido, ella es la que más lo usa.", "Validación natural y cálida."),
    ],
    improvements: [
      { instead: "Separar la instalación sin validar la dirección.", tryThis: "“¿Sigue siendo calle Las Lomas 380? Así le separo el sábado.”" },
      { instead: "“No hay un día sin internet.”", tryThis: "“Su esposa puede subir un video de 4K en minutos, sin cortes.”" },
    ],
  },
  {
    id: "PS-905",
    personaId: "per-indeciso",
    advisorId: "adv-09",
    dateLabel: "Vie 16 oct · 15:05",
    durationSec: 214,
    outcome: "follow-up",
    transcript: PT905,
    evaluation: [
      c("opening", 74, "Soy Andrea, de WIN. Le llamo por su consulta de cobertura.", "Agrega tu apellido y pide permiso para continuar."),
      c("discovery", 48, "No se preocupe. Tenemos el plan de 300 megas a 69 soles, es muy bueno.", "En lugar de ofrecer de inmediato, prueba “¿quiénes usan internet en casa y para qué?”."),
      c("coverage", 66, "Con fibra ya no se le va a cortar como con el chip.", "Buena comparación; valida la dirección antes."),
      c("offer", 60, "Es la velocidad. Con eso su hija puede trabajar tranquila.", "Explica sin tecnicismos: “su hija podrá tener videollamadas sin que se corten”."),
      c("objections", 54, "Claro, señora. Consúltelo y nos llama.", "En lugar de soltar la llamada, prueba “¿le parece si la llamo cuando esté su hija, hoy a las 7?”."),
      c("closing", 42, "Consúltelo y nos llama.", "Nunca dejes la iniciativa al cliente: acuerda fecha, hora y canal."),
      c("empathy", 74, "No se preocupe.", "Buen tono con una clienta mayor; ve más despacio al explicar."),
    ],
    improvements: [
      { instead: "“Consúltelo y nos llama.”", tryThis: "“¿Le parece si hoy a las 7 hablamos los tres con su hija?”" },
      { instead: "“Es la velocidad.”", tryThis: "“Es lo que permite que su hija trabaje y usted vea sus novelas a la vez, sin cortes.”" },
    ],
  },
];

export const PRACTICE_SESSION_BY_ID: Record<string, PracticeSession> = Object.fromEntries(
  PRACTICE_SESSIONS.map((session) => [session.id, session]),
);
