import type { ActiveAtcSituation, AtcCoachCard, AtcCoachMissingStep, AtcCoachStage } from "./atc-types";

/**
 * Playbook oficial de coaching en vivo para ATC, basado en
 * `PROTOCOLO_ATC_V01.pdf.pdf` y `PAUTA_CALIDAD_ATC_V01.xlsx`.
 */

export const ATC_SITUATION_CARDS: Record<ActiveAtcSituation, AtcCoachCard> = {
  cliente_dificil: {
    id: "atc-sit-dificil",
    kind: "situation",
    title: "Contención de cliente molesto/hostil",
    tip: "Valida su malestar con calma, no confrontes ni interrumpas, y evita inducir a reclamo o baja.",
    suggestedLine:
      "Comprendo tu malestar y lamento los inconvenientes presentados. Estoy aquí para ayudarte a resolverlo; permíteme revisar tu caso.",
    criterionId: "empathy",
    priority: 100,
  },
  queja_reclamo: {
    id: "atc-sit-reclamo",
    kind: "situation",
    title: "Queja o Libro de Reclamaciones",
    tip: "Atiende el reclamo en la misma llamada (NO derives a la web), aplica sondeo y valida los 6 datos del titular.",
    suggestedLine:
      "Entiendo completamente y vamos a gestionarlo juntos en esta llamada. Cuéntame, ¿cuáles son los inconvenientes que estás presentando?",
    criterionId: "knowledge_speech",
    priority: 98,
  },
  validacion_identidad: {
    id: "atc-sit-validacion",
    kind: "situation",
    title: "Validación de identidad y token",
    tip: "Distingue si es titular o tercero; si se resiste, explica que protege su servicio contra terceros y envía el token de 6 dígitos.",
    suggestedLine:
      "Por seguridad, confírmame tus nombres completos, número de DNI y dirección de instalación para validar tu identidad.",
    criterionId: "validation",
    priority: 95,
  },
  tiempo_espera: {
    id: "atc-sit-espera",
    kind: "situation",
    title: "Control de tiempo de espera",
    tip: "Justifica siempre antes de poner en espera, no superes los 60 segundos y agradece al retomar.",
    suggestedLine:
      "Por favor, bríndame unos instantes para revisar tu información en el sistema. Gracias por tu espera.",
    criterionId: "hold_times",
    priority: 92,
  },
  speech_normado: {
    id: "atc-sit-speech",
    kind: "situation",
    title: "Speech normado y código CRM",
    tip: "Aplica el speech vigente con plazos/SLA exactos y entrega el código de solicitud CRM al finalizar la gestión.",
    suggestedLine:
      "Hemos registrado tu solicitud correctamente. Tu código de atención es el [indicar ID de CRM] y el plazo de atención es el indicado.",
    criterionId: "knowledge_speech",
    priority: 85,
  },
  autogestion_mi_win: {
    id: "atc-sit-miwin",
    kind: "situation",
    title: "Fomentar App Mi WIN / Mi Portal",
    tip: "Si el cliente está conforme con la solución, oriéntalo a usar App Mi WIN o www.miportal.win.pe.",
    suggestedLine:
      "Recuerda que también puedes descargar la App Mi WIN o ingresar a www.miportal.win.pe para ver tus recibos y gestionar tu red.",
    criterionId: "closing_survey",
    priority: 75,
  },
  cierre_encuesta: {
    id: "atc-sit-encuesta",
    kind: "situation",
    title: "Aseguramiento y derivación a encuesta",
    tip: "Confirma comprensión con pregunta cerrada (no abierta), despídete agradeciendo y transfiere a la encuesta.",
    suggestedLine:
      "¿La información brindada fue clara? Ha sido un gusto atenderte hoy; te voy a transferir a una breve encuesta de satisfacción.",
    criterionId: "closing_survey",
    priority: 90,
  },
};

export const ATC_MISSING_CARDS: Record<AtcCoachMissingStep, AtcCoachCard> = {
  greeting_missing: {
    id: "atc-miss-saludo",
    kind: "missing",
    title: "Completa el saludo protocolar (3 pasos)",
    tip: "Saluda con marca WIN, preséntate con nombre y apellido propios y pregunta el nombre del cliente.",
    suggestedLine:
      "Bienvenido(a) a WIN, te saluda [Nombre y Apellido]. ¿Con quién tengo el gusto?",
    criterionId: "greeting",
    priority: 96,
  },
  empathy_missing: {
    id: "atc-miss-empatia",
    kind: "missing",
    title: "Usa frases de empatía y personaliza",
    tip: "Llama al cliente por su nombre (mínimo 3 veces) y muestra disposición explícita antes de pedir datos.",
    suggestedLine:
      "Comprendo tu situación, [Nombre]. Con gusto te ayudo a revisarlo ahora mismo.",
    criterionId: "empathy",
    priority: 82,
  },
  validation_missing: {
    id: "atc-miss-validacion",
    kind: "missing",
    title: "Falta validar identidad antes de informar",
    tip: "No entregues datos confidenciales de la cuenta ni ejecutes variaciones sin validar titularidad.",
    suggestedLine:
      "Antes de revisar el detalle de tu cuenta, por seguridad indícame tu nombre completo, DNI y dirección de instalación.",
    criterionId: "validation",
    priority: 88,
  },
  code_missing: {
    id: "atc-miss-codigo",
    kind: "missing",
    title: "Entrega el código de solicitud / SLA",
    tip: "Recuerda informar el código de solicitud (CRM/SAR/VT) y el plazo exacto de atención antes de cerrar.",
    suggestedLine:
      "Tu solicitud quedó registrada con el código CRM-XXXXX; el plazo de atención es el que te acabo de indicar.",
    criterionId: "knowledge_speech",
    priority: 80,
  },
  survey_missing: {
    id: "atc-miss-encuesta",
    kind: "missing",
    title: "Asegura comprensión y deriva a encuesta",
    tip: "Aplica pregunta cerrada de comprensión («¿Fue clara la información?») y deriva a la encuesta de satisfacción.",
    suggestedLine:
      "¿La información brindada fue clara? Te transfiero ahora a una breve encuesta para calificar esta atención.",
    criterionId: "closing_survey",
    priority: 78,
  },
};

export const ATC_STAGE_CARDS: Record<AtcCoachStage, AtcCoachCard> = {
  saludo: {
    id: "atc-stage-saludo",
    kind: "stage",
    title: "Etapa: Saludo inicial (< 4 s)",
    tip: "Contesta rápido con saludo WIN, nombre y apellido, y pregunta el nombre del cliente.",
    suggestedLine: "Gracias por llamar a WIN, mi nombre es [Nombre Apellido]. ¿Con quién tengo el gusto?",
    criterionId: "greeting",
    priority: 40,
  },
  sondeo_validacion: {
    id: "atc-stage-sondeo",
    kind: "stage",
    title: "Etapa: Sondeo y validación",
    tip: "Escucha el motivo completo, parafrasea si es extenso y valida titularidad si requiere datos confidenciales.",
    suggestedLine: "Entiendo, [Nombre]. Para ayudarte con tu consulta, ¿me confirmas tu DNI y dirección de instalación?",
    criterionId: "identification",
    priority: 40,
  },
  gestion_solucion: {
    id: "atc-stage-gestion",
    kind: "stage",
    title: "Etapa: Gestión y speech normado",
    tip: "Explica sin tecnicismos, justifica cualquier espera (≤ 60 s) y entrega plazos y código CRM.",
    suggestedLine: "Permíteme unos instantes para validar esto en el sistema y darte una respuesta exacta.",
    criterionId: "knowledge_speech",
    priority: 40,
  },
  aseguramiento_cierre: {
    id: "atc-stage-cierre",
    kind: "stage",
    title: "Etapa: Aseguramiento y encuesta",
    tip: "Verifica comprensión con pregunta cerrada, fomenta App Mi WIN y transfiere a encuesta.",
    suggestedLine: "¿La información brindada fue clara? Ha sido un gusto atenderte, te transfiero a nuestra breve encuesta.",
    criterionId: "closing_survey",
    priority: 40,
  },
};

export const ATC_HIGH_HOSTILITY_CARD: AtcCoachCard = {
  id: "atc-hostilidad-alta",
  kind: "hostility",
  title: "Alerta: Hostilidad alta (Nivel 4–5)",
  tip: "Mantén tono sereno y respetuoso; contiene la molestia, evita tecnicismos y no confrontes.",
  suggestedLine:
    "Entiendo su molestia y lamento los inconvenientes. Tratemos de revisar esto juntos paso a paso para darle solución hoy.",
  criterionId: "empathy",
  priority: 99,
};

const ALL_ATC_CARDS: readonly AtcCoachCard[] = [
  ...Object.values(ATC_SITUATION_CARDS),
  ...Object.values(ATC_MISSING_CARDS),
  ...Object.values(ATC_STAGE_CARDS),
  ATC_HIGH_HOSTILITY_CARD,
];

export const ATC_PLAYBOOK_BY_ID: Record<string, AtcCoachCard> = Object.fromEntries(
  ALL_ATC_CARDS.map((card) => [card.id, card]),
);
