import type { ActiveObjection, CoachCard, CoachMissingStep, CoachStage } from "./types";

/**
 * The WIN live-coaching playbook: approved cards only. The classifier never
 * writes text; `./select.ts` picks one of these cards from its typed answers,
 * so a tip can never invent a price, a promotion or a promise.
 *
 * Tone: empathy first, ask before pitching, acknowledge the competitor without
 * bashing it, and close with a trial question or a concrete next step.
 * Lines use "usted" (neutral Peruvian Spanish) and hedge anything that depends
 * on the current offer ("si aplica", "le confirmo").
 */

type ObjectionCards = {
  /** First time the objection comes up: acknowledge it and ask to understand it. */
  first: CoachCard;
  /** The prospect insists after a first answer: answer with value and move forward. */
  insist: CoachCard;
};

export const OBJECTION_CARDS: Record<ActiveObjection, ObjectionCards> = {
  precio: {
    first: {
      id: "obj-precio",
      kind: "objection",
      title: "Objeción de precio",
      tip: "Valida la preocupación y pregunta cuánto paga hoy y qué incluye antes de hablar del plan.",
      suggestedLine: "Entiendo, cuidar el presupuesto es importante. ¿Cuánto paga hoy por su internet y qué velocidad tiene?",
      rubricCriterionId: "objections",
      priority: 100,
    },
    insist: {
      id: "obj-precio-insiste",
      kind: "objection",
      title: "Precio: muestra el valor total",
      tip: "Compara con el cliente el costo de todo el año frente a lo que paga hoy y lígalo a lo que necesita; no inventes descuentos.",
      suggestedLine: "Hagamos la cuenta juntos: si comparamos lo que paga en todo el año con este plan, ¿le parece si revisamos la diferencia?",
      rubricCriterionId: "objections",
      priority: 100,
    },
  },
  competidor: {
    first: {
      id: "obj-competidor",
      kind: "objection",
      title: "Viene de la competencia",
      tip: "Reconoce su experiencia sin hablar mal de su operador y pregunta qué valora y qué mejoraría.",
      suggestedLine: "Qué bueno que le haya funcionado. ¿Qué es lo que más valora de su servicio actual y qué le gustaría que fuera mejor?",
      rubricCriterionId: "objections",
      priority: 100,
    },
    insist: {
      id: "obj-competidor-insiste",
      kind: "objection",
      title: "Competencia: diferencia con hechos",
      tip: "No entres en una guerra de precios ni critiques al otro operador: conecta la fibra hasta el hogar con lo que él valora.",
      suggestedLine: "Más que comparar marcas, comparemos lo que usted necesita. ¿Le gustaría ver cómo se notaría la fibra hasta su hogar en su día a día?",
      rubricCriterionId: "objections",
      priority: 100,
    },
  },
  cobertura: {
    first: {
      id: "obj-cobertura",
      kind: "objection",
      title: "Duda de cobertura",
      tip: "Pide la dirección completa y confirma la cobertura de fibra antes de seguir; explica la fibra hasta el hogar en simple.",
      suggestedLine: "Para confirmarle con certeza, ¿me indica su dirección completa con alguna referencia? Así valido la cobertura de fibra en su zona.",
      rubricCriterionId: "coverage",
      priority: 100,
    },
    insist: {
      id: "obj-cobertura-insiste",
      kind: "objection",
      title: "Cobertura: no prometas sin validar",
      tip: "Si la cobertura no está confirmada, no la prometas: acuerda validarla y un recontacto con hora y canal.",
      suggestedLine: "Prefiero no prometerle nada sin verificarlo. Valido la cobertura en su dirección y le confirmo, ¿a qué hora le puedo llamar?",
      rubricCriterionId: "coverage",
      priority: 100,
    },
  },
  lo_voy_a_pensar: {
    first: {
      id: "obj-pensar",
      kind: "objection",
      title: "«Lo voy a pensar»",
      tip: "No lo dejes ir sin entender la duda real: pregunta con amabilidad qué le falta para decidir.",
      suggestedLine: "Claro, es una decisión importante. Para ayudarle mejor, ¿qué le genera más duda: el precio, la instalación o el cambio de operador?",
      rubricCriterionId: "objections",
      priority: 100,
    },
    insist: {
      id: "obj-pensar-insiste",
      kind: "objection",
      title: "Acuerda un siguiente paso",
      tip: "Si insiste en pensarlo, cierra un siguiente paso concreto con día, hora y canal en vez de un «lo llamo luego».",
      suggestedLine: "Me parece bien que lo converse. ¿Le parece si lo llamo mañana por la tarde, o prefiere que le escriba por WhatsApp?",
      rubricCriterionId: "closing",
      priority: 100,
    },
  },
  velocidad: {
    first: {
      id: "obj-velocidad",
      kind: "objection",
      title: "Duda de velocidad",
      tip: "Pregunta para qué usan el internet y cuántos equipos se conectan antes de recomendar una velocidad.",
      suggestedLine: "¿Qué actividades hacen en casa que necesitan más velocidad, y cuántos equipos se conectan a la vez?",
      rubricCriterionId: "discovery",
      priority: 100,
    },
    insist: {
      id: "obj-velocidad-insiste",
      kind: "objection",
      title: "Velocidad: tradúcela a beneficio",
      tip: "Traduce la velocidad en lo que el cliente gana en su uso concreto, sin prometer cifras que no puedas confirmar.",
      suggestedLine: "Con fibra hasta su hogar, varias personas pueden conectarse a la vez con más estabilidad. ¿Eso resolvería lo que hoy le molesta?",
      rubricCriterionId: "offer",
      priority: 100,
    },
  },
  soporte: {
    first: {
      id: "obj-soporte",
      kind: "objection",
      title: "Desconfianza en el soporte",
      tip: "Reconoce la mala experiencia y pregunta qué pasó antes de explicar cómo funciona la atención.",
      suggestedLine: "Lamento que haya pasado por eso. ¿Qué fue lo que más le incomodó de la atención que recibió?",
      rubricCriterionId: "empathy",
      priority: 100,
    },
    insist: {
      id: "obj-soporte-insiste",
      kind: "objection",
      title: "Soporte: da tranquilidad concreta",
      tip: "Explica los canales de atención sin exagerar y ofrece acompañar personalmente el proceso de instalación.",
      suggestedLine: "Le cuento cómo funcionan nuestros canales de atención y yo le hago seguimiento hasta la instalación. ¿Qué le daría más tranquilidad?",
      rubricCriterionId: "objections",
      priority: 100,
    },
  },
  contrato_permanencia: {
    first: {
      id: "obj-contrato",
      kind: "objection",
      title: "Duda sobre el contrato",
      tip: "Pregunta qué le preocupa del contrato y explica las condiciones con claridad, sin esconder nada.",
      suggestedLine: "Es muy válido preguntarlo. ¿Qué le preocupa más: el plazo, una penalidad o poder cambiar de plan después?",
      rubricCriterionId: "objections",
      priority: 100,
    },
    insist: {
      id: "obj-contrato-insiste",
      kind: "objection",
      title: "Contrato: condiciones por escrito",
      tip: "No afirmes condiciones que no hayas confirmado; ofrece enviarlas por escrito antes de que decida.",
      suggestedLine: "Para que quede todo claro, le envío las condiciones por escrito antes de confirmar. ¿Le parece por WhatsApp o por correo?",
      rubricCriterionId: "objections",
      priority: 100,
    },
  },
  instalacion: {
    first: {
      id: "obj-instalacion",
      kind: "objection",
      title: "Duda sobre la instalación",
      tip: "Pregunta qué le preocupa de la instalación y responde solo con condiciones que puedas confirmar.",
      suggestedLine: "Entiendo. ¿Qué le preocupa más de la instalación: el costo, la fecha o los trabajos en su casa?",
      rubricCriterionId: "objections",
      priority: 100,
    },
    insist: {
      id: "obj-instalacion-insiste",
      kind: "objection",
      title: "Instalación: confirma y agenda",
      tip: "Confirma las condiciones de instalación de la promoción vigente por escrito y propón una fecha tentativa.",
      suggestedLine: "Le confirmo las condiciones de instalación de su plan y, si aplica sin costo, se lo dejo por escrito. ¿Vemos una fecha tentativa?",
      rubricCriterionId: "closing",
      priority: 100,
    },
  },
};

/** Fallback guidance for each stage of the call. */
export const STAGE_CARDS: Record<CoachStage, CoachCard> = {
  apertura: {
    id: "stage-apertura",
    kind: "stage",
    title: "Abre la llamada",
    tip: "Di tu nombre y que llamas de WIN, confirma con quién hablas y el motivo en los primeros segundos.",
    suggestedLine: "Buenos días, le saluda [tu nombre] de WIN Internet. Le llamo por la consulta que dejó sobre internet para su hogar, ¿tiene un par de minutos?",
    rubricCriterionId: "opening",
    priority: 10,
  },
  descubrimiento: {
    id: "stage-descubrimiento",
    kind: "stage",
    title: "Descubre antes de ofrecer",
    tip: "Haz preguntas abiertas: quiénes usan el internet, para qué y qué le molesta del servicio actual.",
    suggestedLine: "Cuénteme, ¿quiénes usan el internet en casa y para qué lo usan más?",
    rubricCriterionId: "discovery",
    priority: 10,
  },
  oferta: {
    id: "stage-oferta",
    kind: "stage",
    title: "Ofrece según lo que descubriste",
    tip: "Recomienda un plan según lo que te contó y explica el beneficio concreto, no solo la velocidad.",
    suggestedLine: "Por lo que me cuenta, este plan permitiría que todos en casa se conecten a la vez sin que se ponga lento. ¿Qué le parece?",
    rubricCriterionId: "offer",
    priority: 10,
  },
  manejo_objeciones: {
    id: "stage-objeciones",
    kind: "stage",
    title: "Escucha la objeción completa",
    tip: "Deja terminar al cliente, valida lo que siente y pregunta para entender antes de responder con valor.",
    suggestedLine: "Le entiendo perfectamente. Para responderle bien, ¿me cuenta un poco más qué es lo que le preocupa?",
    rubricCriterionId: "objections",
    priority: 10,
  },
  cierre: {
    id: "stage-cierre",
    kind: "stage",
    title: "Pide la venta",
    tip: "Pide la venta de forma directa o acuerda un siguiente paso con fecha y canal.",
    suggestedLine: "Si le parece bien, avanzamos con su solicitud y coordinamos la instalación. ¿Qué día le acomoda más?",
    rubricCriterionId: "closing",
    priority: 10,
  },
};

/** Rubric gaps: a step the advisor has not done yet. */
export const MISSING_STEP_CARDS: Record<CoachMissingStep, CoachCard> = {
  opening_missing: {
    id: "gap-apertura",
    kind: "missing",
    title: "Aún no te presentas",
    tip: "Di tu nombre, que llamas de WIN y el motivo de la llamada antes de avanzar.",
    suggestedLine: "Disculpe, no me presenté: le saluda [tu nombre] de WIN Internet y le llamo por su consulta sobre internet para el hogar.",
    rubricCriterionId: "opening",
    priority: 90,
  },
  discovery_missing: {
    id: "gap-descubrimiento",
    kind: "missing",
    title: "Falta descubrir necesidades",
    tip: "Antes de ofrecer, pregunta por el uso, cuántas personas hay en casa y quién es su proveedor actual.",
    suggestedLine: "Antes de recomendarle algo, ¿me cuenta cuántas personas usan el internet en casa y con qué operador lo tiene hoy?",
    rubricCriterionId: "discovery",
    priority: 80,
  },
  close_missing: {
    id: "gap-cierre",
    kind: "missing",
    title: "Intenta un cierre de prueba",
    tip: "Haz una pregunta de cierre de prueba para medir si está listo, o acuerda un siguiente paso concreto.",
    suggestedLine: "¿Cómo lo ve hasta ahora? Si le hace sentido, dejo registrada su solicitud y coordinamos la instalación.",
    rubricCriterionId: "closing",
    priority: 75,
  },
  coverage_missing: {
    id: "gap-cobertura",
    kind: "missing",
    title: "Valida la cobertura",
    tip: "Pide la dirección completa y confirma la cobertura de fibra antes de hablar de instalación o cierre.",
    suggestedLine: "Para asegurarnos de que la fibra llega a su casa, ¿me confirma su dirección completa con alguna referencia?",
    rubricCriterionId: "coverage",
    priority: 70,
  },
  benefit_missing: {
    id: "gap-beneficio",
    kind: "missing",
    title: "Habla de beneficios",
    tip: "Conecta cada característica del plan con algo que el cliente te dijo que necesita.",
    suggestedLine: "¿Qué cambiaría en su día a día si el internet no se pusiera lento cuando todos se conectan a la vez?",
    rubricCriterionId: "offer",
    priority: 65,
  },
};

/** Cards driven by the prospect's interest level. */
export const INTEREST_CARDS = {
  high: {
    id: "interes-alto",
    kind: "interest",
    title: "Interés alto: pide el cierre",
    tip: "El cliente muestra señales de compra: deja de explicar y pide la venta con una pregunta directa.",
    suggestedLine: "Perfecto. ¿Le parece si avanzamos con la solicitud y vemos qué día le acomoda para la instalación?",
    rubricCriterionId: "closing",
    priority: 85,
  },
  low: {
    id: "interes-bajo",
    kind: "interest",
    title: "Interés bajo: reconecta",
    tip: "Vuelve a su necesidad principal con una pregunta abierta en lugar de seguir presentando el plan.",
    suggestedLine: "Le pregunto algo: ¿qué es lo que más le molesta hoy de su internet?",
    rubricCriterionId: "empathy",
    priority: 60,
  },
} as const satisfies Record<"high" | "low", CoachCard>;

/** Every card, for lookups by id and for counting. */
export const PLAYBOOK: readonly CoachCard[] = [
  ...Object.values(OBJECTION_CARDS).flatMap((cards) => [cards.first, cards.insist]),
  ...Object.values(STAGE_CARDS),
  ...Object.values(MISSING_STEP_CARDS),
  INTEREST_CARDS.high,
  INTEREST_CARDS.low,
];

export const PLAYBOOK_BY_ID: Readonly<Record<string, CoachCard>> = Object.fromEntries(PLAYBOOK.map((card) => [card.id, card]));
