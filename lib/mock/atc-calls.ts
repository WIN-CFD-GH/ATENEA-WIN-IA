import type { AtcCriterionId, AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcOutcome } from "@/lib/domain/atc-trainer";
import type { PracticeTurn } from "@/lib/domain/trainer";

export type AtcCall = {
  id: string;
  advisorId: string;
  customerName: string;
  scenarioId: string;
  scenarioTitle: string;
  dateLabel: string;
  durationSec: number;
  hostilityReached: 1 | 2 | 3 | 4 | 5;
  outcome: AtcOutcome;
  summary: string;
  evaluation: readonly AtcCriterionScore[];
  transcript: readonly PracticeTurn[];
};

function c(criterionId: AtcCriterionId, score: number, evidence: string, suggestion: string): AtcCriterionScore {
  return { criterionId, score, evidence, suggestion };
}

export const ATC_CALLS: readonly AtcCall[] = [
  {
    id: "ATC-C101",
    advisorId: "adv-01",
    customerName: "Lucía Mendoza",
    scenarioId: "facturacion",
    scenarioTitle: "Facturación",
    dateLabel: "Hoy · 09:15",
    durationSec: 214,
    hostilityReached: 2,
    outcome: "resolved",
    summary: "Cliente consultó por cobro adicional en recibo. Se validó identidad, se escaló Nota de Crédito (48 h) y se derivó a encuesta.",
    evaluation: [
      c("greeting", 92, "Bienvenido a WIN, te saluda Rosa Huamán. ¿Con quién tengo el gusto?", "Mantén el mismo saludo dentro de los 4 s."),
      c("empathy", 88, "Comprendo tu preocupación, Lucía. Vamos a revisarlo juntos.", "Buena contención inicial."),
      c("professionalism", 90, "El ajuste se aplicará mediante Nota de Crédito en un plazo máximo de 48 horas.", "Explicación clara y segura."),
      c("hold_times", 86, "Por favor, bríndame unos instantes para revisar tu recibo en el sistema.", "Justificó la espera y agradeció al volver."),
      c("identification", 85, "Cuéntame, ¿qué monto figura en tu último recibo?", "Buen sondeo del detalle."),
      c("validation", 90, "Por seguridad, confírmame tu DNI y dirección de instalación.", "Validó titularidad antes de dar montos."),
      c("knowledge_speech", 88, "Tu código de solicitud es el CRM-88120 y se resuelve en máximo 48 horas.", "Entregó SLA y código CRM."),
      c("closing_survey", 90, "¿La información brindada fue clara? Te transfiero a nuestra breve encuesta.", "Cerró con pregunta cerrada y encuesta."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Bienvenido a WIN, te saluda Rosa Huamán. ¿Con quién tengo el gusto?" },
      { at: 5, speaker: "persona", text: "Buenos días, con Lucía Mendoza. Mi recibo vino más alto este mes." },
      { at: 12, speaker: "advisor", text: "Comprendo tu preocupación, Lucía. Vamos a revisarlo juntos. Por seguridad, confírmame tu DNI y dirección de instalación." },
      { at: 22, speaker: "persona", text: "43829104, Av. Universitaria 1840, San Miguel." },
      { at: 30, speaker: "advisor", text: "Por favor, bríndame unos instantes para revisar tu recibo en el sistema." },
      { at: 52, speaker: "advisor", text: "Gracias por tu espera, Lucía. El ajuste se aplicará mediante Nota de Crédito en un plazo máximo de 48 horas. Tu código de solicitud es el CRM-88120. ¿La información brindada fue clara?" },
      { at: 72, speaker: "persona", text: "Sí, muy clara, gracias." },
      { at: 76, speaker: "advisor", text: "Te transfiero a nuestra breve encuesta de satisfacción. ¡Excelente día!" },
    ],
  },
  {
    id: "ATC-C102",
    advisorId: "adv-03",
    customerName: "Eduardo Navarro",
    scenarioId: "queja-reclamo",
    scenarioTitle: "Queja / Reclamo",
    dateLabel: "Hoy · 10:02",
    durationSec: 342,
    hostilityReached: 4,
    outcome: "resolved",
    summary: "Cliente molesto exigía Libro de Reclamaciones. El asesor contuvo bien, atendió en línea sin derivar a web y registró la solicitud.",
    evaluation: [
      c("greeting", 84, "Gracias por llamar a WIN, mi nombre es Luis Vega. ¿Con quién tengo el agrado?", "Saludo completo y dentro de tiempo."),
      c("empathy", 82, "Entiendo completamente tu malestar y estoy aquí para ayudarte a resolverlo.", "Contuvo la hostilidad Nivel 4 sin confrontar."),
      c("professionalism", 80, "Vamos a revisar el historial de tu servicio paso a paso.", "Tono sereno ante interrupciones."),
      c("hold_times", 72, "Un momento por favor, estoy validando tu caso.", "Agradece explícitamente la espera al retomar la llamada."),
      c("identification", 86, "Cuéntame con detalle, ¿cuáles son los inconvenientes que estás presentando?", "Sondeo correcto antes de registrar."),
      c("validation", 84, "Indícame tus nombres completos, DNI, dirección y monto del último recibo.", "Aplicó las preguntas de validación del titular."),
      c("knowledge_speech", 85, "Vamos a registrar tu solicitud aquí mismo en la llamada; ¿culminaste con el dictado?", "No derivó a la web y confirmó dictado."),
      c("closing_survey", 82, "¿Quedó clara la información? Te transfiero a la encuesta de satisfacción.", "Fomentó App Mi WIN y derivó a encuesta."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Gracias por llamar a WIN, mi nombre es Luis Vega. ¿Con quién tengo el agrado?" },
      { at: 6, speaker: "persona", text: "Con Eduardo Navarro. Ya es la tercera vez que llamo y quiero el Libro de Reclamaciones." },
      { at: 14, speaker: "advisor", text: "Entiendo completamente tu malestar, Eduardo, y estoy aquí para ayudarte a resolverlo. Cuéntame con detalle, ¿cuáles son los inconvenientes que estás presentando?" },
      { at: 32, speaker: "persona", text: "Se me corta el internet todas las noches y nadie me da solución." },
      { at: 40, speaker: "advisor", text: "Vamos a registrar tu solicitud aquí mismo en la llamada. Por seguridad, indícame tus nombres completos, DNI, dirección y monto del último recibo." },
      { at: 65, speaker: "persona", text: "Eduardo Navarro, 10548723, Av. La Marina 1420, pagué 139 soles." },
      { at: 80, speaker: "advisor", text: "Listo, Eduardo. Tu reclamo quedó registrado con código SAR-44109. ¿Quedó clara la información? Te transfiero a la encuesta de satisfacción." },
    ],
  },
  {
    id: "ATC-C103",
    advisorId: "adv-05",
    customerName: "Marco Antonio Silva",
    scenarioId: "traslado",
    scenarioTitle: "Traslado",
    dateLabel: "Ayer · 16:40",
    durationSec: 265,
    hostilityReached: 2,
    outcome: "resolved",
    summary: "Solicitud de traslado en Miraflores (piso 5). Se validó cobertura y token, se informó costo S/ 1.00 y plazo de 24 h.",
    evaluation: [
      c("greeting", 88, "Hola Winner, te saluda Carla Díaz. ¿Con quién tengo el gusto?", "Buen saludo oficial."),
      c("empathy", 84, "Entiendo que una mudanza es un gran paso, con gusto te ayudo.", "Cercanía adecuada."),
      c("professionalism", 88, "El traslado toma 24 horas calendario y aplica hasta el piso 7.", "Información precisa."),
      c("hold_times", 85, "Bríndame unos instantes para validar cobertura en la nueva dirección.", "Espera corta y justificada."),
      c("identification", 90, "¿Me indicas la dirección exacta, tipo de vivienda y piso?", "Preguntó todos los datos de traslado."),
      c("validation", 90, "Acabo de enviarte un código de 6 dígitos, ¿me lo confirmas?", "Validó identidad y token."),
      c("knowledge_speech", 89, "Tiene un costo de S/ 1.00 en tu próximo recibo y tu código es CRM-77501.", "Cumplió SLA, tarifa y código CRM."),
      c("closing_survey", 86, "¿La información fue clara? No olvides usar App Mi WIN. Te paso a encuesta.", "Cierre completo."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Hola Winner, te saluda Carla Díaz. ¿Con quién tengo el gusto?" },
      { at: 5, speaker: "persona", text: "Con Marco Silva, me mudo a Miraflores y quiero trasladar mi servicio." },
      { at: 14, speaker: "advisor", text: "Entiendo que una mudanza es un gran paso, Marco. ¿Me indicas la dirección exacta, tipo de vivienda y piso?" },
      { at: 30, speaker: "persona", text: "Calle José Gálvez 320, edificio piso 5." },
      { at: 40, speaker: "advisor", text: "Acabo de enviarte un código de 6 dígitos, ¿me lo confirmas?" },
      { at: 48, speaker: "persona", text: "825614." },
      { at: 55, speaker: "advisor", text: "Tiene un costo de S/ 1.00 en tu próximo recibo, toma 24 horas calendario y tu código es CRM-77501. ¿La información fue clara? Te paso a encuesta." },
    ],
  },
  {
    id: "ATC-C104",
    advisorId: "adv-06",
    customerName: "Gabriela Rojas",
    scenarioId: "baja",
    scenarioTitle: "Baja",
    dateLabel: "Ayer · 14:12",
    durationSec: 198,
    hostilityReached: 5,
    outcome: "transferred",
    summary: "Cliente pidió baja total por cortes reiterados. Se contuvo en Nivel 5 y se transfirió a Fidelizaciones dentro de horario.",
    evaluation: [
      c("greeting", 78, "Bienvenido a WIN, te saluda Diego Salazar. ¿Cuál es tu nombre?", "Usa «¿Con quién tengo el gusto?» en lugar de «¿Cuál es tu nombre?»."),
      c("empathy", 74, "Entiendo tu molestia, permíteme ayudarte antes de tomar la decisión.", "Refuerza frases de empatía antes de transferir."),
      c("professionalism", 76, "Nuestro equipo de Fidelizaciones te atenderá en aproximadamente 1 minuto.", "Lenguaje correcto."),
      c("hold_times", 70, "Un momento para validar tu cuenta.", "Justifica con mayor detalle antes de poner en espera."),
      c("identification", 72, "¿Cuál es el motivo de tu solicitud de baja?", "Sondea el inconveniente técnico con una pregunta más."),
      c("validation", 80, "Confírmame tu DNI y código de verificación de 6 dígitos.", "Validación completa."),
      c("knowledge_speech", 75, "Te conecto con Fidelizaciones, el tiempo de transferencia es de 1 minuto.", "Speech de transferencia correcto."),
      c("closing_survey", 60, "Te transfiero ahora.", "Recuerda confirmar si quedó claro antes de derivar."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Bienvenido a WIN, te saluda Diego Salazar. ¿Cuál es tu nombre?" },
      { at: 5, speaker: "persona", text: "Gabriela Rojas. Quiero dar de baja mi servicio ahora mismo porque se corta mucho." },
      { at: 14, speaker: "advisor", text: "Entiendo tu molestia, Gabriela, permíteme ayudarte. Confírmame tu DNI y código de verificación de 6 dígitos." },
      { at: 32, speaker: "persona", text: "40318295 y el código es 276451." },
      { at: 45, speaker: "advisor", text: "Gracias. Te conecto con Fidelizaciones, el tiempo de transferencia es de 1 minuto." },
    ],
  },
  {
    id: "ATC-C105",
    advisorId: "adv-02",
    customerName: "Patricia Benítez",
    scenarioId: "suspension-temporal",
    scenarioTitle: "Suspensión temporal",
    dateLabel: "Hace 2 días",
    durationSec: 230,
    hostilityReached: 2,
    outcome: "resolved",
    summary: "Solicitó suspensión por 10 días; se explicó plazo mínimo OSIPTEL (15 días) y se registró por 15 días con código CRM.",
    evaluation: [
      c("greeting", 90, "Gracias por llamar a WIN, te saluda Andrea Paredes. ¿Con quién tengo el gusto?", "Saludo completo."),
      c("empathy", 84, "Claro, Patricia, con gusto te oriento sobre la suspensión por tu viaje.", "Buen tono."),
      c("professionalism", 88, "Por normativa OSIPTEL el plazo mínimo es de 15 días y máximo 60 días calendario.", "Explicación clara de normativa."),
      c("hold_times", 86, "Permíteme unos instantes para registrar las fechas.", "Espera breve y justificada."),
      c("identification", 85, "¿Qué fecha de inicio y fin deseas considerar?", "Sondeo directo."),
      c("validation", 88, "Te envié el código de 6 dígitos a tu correo, ¿me lo dictas?", "Token validado."),
      c("knowledge_speech", 90, "En tu siguiente recibo verás el ajuste proporcional por los días suspendidos. Código CRM-61029.", "Informó impacto en facturación y código."),
      c("closing_survey", 88, "¿Fue clara la información? Te transfiero a encuesta.", "Cierre correcto."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Gracias por llamar a WIN, te saluda Andrea Paredes. ¿Con quién tengo el gusto?" },
      { at: 6, speaker: "persona", text: "Patricia Benítez, quiero suspender mi internet por 10 días." },
      { at: 14, speaker: "advisor", text: "Claro, Patricia. Por normativa OSIPTEL el plazo mínimo es de 15 días y máximo 60 días calendario. ¿Te parece si lo registramos por 15 días?" },
      { at: 28, speaker: "persona", text: "Está bien, hagámoslo por 15 días." },
      { at: 35, speaker: "advisor", text: "Te envié el código de 6 dígitos a tu correo, ¿me lo dictas?" },
      { at: 42, speaker: "persona", text: "317490." },
      { at: 48, speaker: "advisor", text: "Registrado con código CRM-61029. ¿Fue clara la información? Te transfiero a encuesta." },
    ],
  },
  {
    id: "ATC-C106",
    advisorId: "adv-04",
    customerName: "Jorge Luis Paredes",
    scenarioId: "consulta-saldo",
    scenarioTitle: "Consulta de saldo / deuda",
    dateLabel: "Hace 2 días",
    durationSec: 175,
    hostilityReached: 3,
    outcome: "unresolved",
    summary: "Cliente molesto por corte de servicio. Faltó validar identidad antes de mencionar monto y no se derivó a encuesta al cerrar.",
    evaluation: [
      c("greeting", 65, "Aló, WIN Internet, buenas tardes.", "Faltó presentarse con nombre y apellido y preguntar el nombre del cliente."),
      c("empathy", 62, "Ya señor, déjeme ver su deuda.", "Usa frases de empatía y evita tono mecánico."),
      c("professionalism", 70, "Su recibo venció el 28 y la reconexión demora hasta 24 horas.", "Plazo correcto."),
      c("hold_times", 58, "Espéreme un minuto.", "Explica el motivo de la espera y agradece al retomar."),
      c("identification", 74, "¿Por qué motivo llama?", "Pregunta de forma más cálida: «¿En qué te puedo ayudar hoy?»."),
      c("validation", 45, "Tiene una deuda de 69 soles.", "No entregues montos ni datos sin validar DNI y dirección."),
      c("knowledge_speech", 72, "Puede pagar por Yape o App Mi WIN y en 24 horas se reconecta.", "Faltó indicar el código de abonado."),
      c("closing_survey", 48, "Listo, gracias por llamar.", "Faltó pregunta cerrada de comprensión y derivación a encuesta."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Aló, WIN Internet, buenas tardes. ¿Por qué motivo llama?" },
      { at: 5, speaker: "persona", text: "Me cortaron el internet y quiero saber cuánto debo." },
      { at: 12, speaker: "advisor", text: "Espéreme un minuto. Tiene una deuda de 69 soles, puede pagar por Yape o App Mi WIN y en 24 horas se reconecta." },
      { at: 28, speaker: "persona", text: "Ya, gracias." },
      { at: 32, speaker: "advisor", text: "Listo, gracias por llamar." },
    ],
  },
  {
    id: "ATC-C107",
    advisorId: "adv-07",
    customerName: "Carlos Huamán",
    scenarioId: "soporte-tecnico",
    scenarioTitle: "Soporte técnico (1ra Línea / DGO)",
    dateLabel: "Hoy · 11:20",
    durationSec: 254,
    hostilityReached: 2,
    outcome: "resolved",
    summary: "Cliente reportó lentitud WiFi y falla en DGO. El asesor validó titularidad, aplicó descartes sin tecnicismos y orientó uso de App Mi WIN.",
    evaluation: [
      c("greeting", 90, "Bienvenido a WIN, te saluda Sofía Ramos. ¿Con quién tengo el gusto?", "Saludo completo dentro de los 4 s."),
      c("empathy", 86, "Comprendo lo incómodo que es tener lentitud cuando ves tus programas, Carlos.", "Buena empatía inicial."),
      c("professionalism", 88, "La banda 5 GHz te da mayor velocidad cerca del router y la 2.4 GHz mayor alcance.", "Explicó sin usar tecnicismos como ONT o CTO."),
      c("hold_times", 84, "Bríndame unos instantes para verificar el estado de tu servicio en línea.", "Espera justificada y menor a 60 s."),
      c("identification", 88, "¿Las luces de tu router están en verde o ves alguna luz roja parpadeando?", "Sondeo técnico preciso de 1ra línea."),
      c("validation", 86, "Por seguridad, confírmame tu DNI y dirección de instalación.", "Validó antes de revisar el servicio."),
      c("knowledge_speech", 85, "Si luego de reiniciar desde Smart WiFi persiste, generamos ticket; tu código de atención es CRM-90412.", "Aplicó flujo de soporte y entregó código."),
      c("closing_survey", 89, "¿La información brindada fue clara? Te transfiero a nuestra breve encuesta.", "Cerró con pregunta cerrada, App Mi WIN y encuesta."),
    ],
    transcript: [
      { at: 0, speaker: "advisor", text: "Bienvenido a WIN, te saluda Sofía Ramos. ¿Con quién tengo el gusto?" },
      { at: 5, speaker: "persona", text: "Con Carlos Huamán, mi internet está lento y DGO no carga en la tele." },
      { at: 14, speaker: "advisor", text: "Comprendo lo incómodo que es, Carlos. Por seguridad, confírmame tu DNI y dirección de instalación." },
      { at: 24, speaker: "persona", text: "42918374, Av. Javier Prado Este 4520, Surco." },
      { at: 32, speaker: "advisor", text: "¿Las luces de tu router están en verde o ves alguna luz roja parpadeando?" },
      { at: 40, speaker: "persona", text: "Todas en verde." },
      { at: 46, speaker: "advisor", text: "Perfecto, puedes reiniciar tu router desde la App Mi WIN en Smart WiFi y conectarte a la red 5 GHz cerca del equipo. Tu código de atención es CRM-90412. ¿La información brindada fue clara? Te transfiero a nuestra breve encuesta." },
    ],
  },
];

export const ATC_CALL_BY_ID: Record<string, AtcCall> = Object.fromEntries(
  ATC_CALLS.map((call) => [call.id, call]),
);
