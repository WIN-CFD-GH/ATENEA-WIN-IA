import type { AtcCriterionId, AtcCriterionScore } from "@/lib/domain/atc-rubric";
import type { AtcPracticeSession, AtcScenario } from "@/lib/domain/atc-trainer";
import type { PracticeTurn } from "@/lib/domain/trainer";

/**
 * Los 9 escenarios oficiales del Simulador ATC (sin Portabilidad) con datos
 * ficticios para validación conversacional y progresión de hostilidad 1 → 5.
 */
export const ATC_SCENARIOS: readonly AtcScenario[] = [
  {
    id: "facturacion",
    title: "Facturación",
    description:
      "Consultas sobre ciclo de facturación, recibo emitido con monto distinto al esperado, medios de pago y ajuste por Nota de Crédito.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Facturación · Ciclo 12/28 y Error de Facturación (48 h)",
    requiresIdentityValidation: true,
    requiresToken: false,
    customerName: "Lucía Mendoza",
    customerAge: 39,
    attitude:
      "Empieza cordial preguntando por un monto mayor en su último recibo, pero se altera progresivamente si no validan sus datos o no le explican el ajuste.",
    publicContext:
      "Cliente titular llama a Atención al Cliente consultando por su último recibo y cómo pagarlo o corregirlo.",
    openingLine:
      "Buenas tardes, estoy llamando porque me ha llegado mi recibo con un monto más alto de lo normal y quiero saber por qué.",
    hidden: {
      isOwner: true,
      dni: "43829104",
      address: "Av. Universitaria 1840, Dpto. 402, San Miguel",
      district: "San Miguel",
      plan: "WIN Fibra 600 Mbps (S/ 89.00/mes)",
      lastBillAmount: "S/ 119.00",
      sva: "Ninguno (no contrató FONOWIN, WINTV ni DGO)",
      recentSuspension: "No tuvo suspensiones en los últimos 3 meses",
      tokenCode: "482910",
      reasonDetail:
        "En su último recibo aparece S/ 119.00 en lugar de S/ 89.00 y además pregunta dónde ver y pagar sus recibos.",
      acceptanceCondition:
        "Que el asesor valide su identidad, explique que escalará a Facturación para Nota de Crédito en máximo 48 horas (si corresponde error), indique el ciclo 12/28 o App Mi WIN/Mi Portal, confirme con pregunta cerrada y derive a encuesta.",
    },
    focusCriteria: ["validation", "knowledge_speech", "empathy", "closing_survey"],
  },
  {
    id: "consulta-saldo",
    title: "Consulta de saldo / deuda",
    description:
      "Validación de monto pendiente, servicio suspendido por falta de pago que no figura en CRM, medios de pago y plazo de reconexión (24 h).",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Facturación · Deuda y Plazo de Reconexión (máx. 24 h)",
    requiresIdentityValidation: true,
    requiresToken: false,
    customerName: "Jorge Luis Paredes",
    customerAge: 44,
    attitude:
      "Inicia tranquilo pidiendo su saldo y código de abonado; se frustra rápido si lo dejan en espera sin explicar o si no le aclaran el plazo de reconexión.",
    publicContext:
      "Cliente llama porque su servicio aparece suspendido aunque asegura haber intentado pagar hace poco.",
    openingLine:
      "Hola, buenos días. Quisiera consultar cuánto tengo de deuda pendiente porque me han cortado el internet.",
    hidden: {
      isOwner: true,
      dni: "41205678",
      address: "Jr. Las Magnolias 312, Los Olivos",
      district: "Los Olivos",
      plan: "WIN Fibra 300 Mbps (S/ 69.00/mes)",
      lastBillAmount: "S/ 69.00",
      sva: "WIN TV Básico",
      recentSuspension: "Sí, suspensión actual por vencimiento del día 28",
      tokenCode: "739204",
      reasonDetail:
        "Tiene un recibo vencido el 28 de S/ 69.00, necesita saber el monto, canales de pago (Yape, BCP, Interbank, BBVA, Scotiabank, App Mi WIN) y cuánto tarda la reconexión.",
      acceptanceCondition:
        "Que el asesor valide identidad, informe el monto/vencimiento y canales de pago con código de abonado, aclare que la reconexión toma máximo 24 horas tras regularizar, aplique pregunta cerrada y derive a encuesta.",
    },
    focusCriteria: ["validation", "hold_times", "knowledge_speech", "closing_survey"],
  },
  {
    id: "cambio-plan",
    title: "Cambio de plan / oferta",
    description:
      "Solicitud de upgrade o downgrade, advertencia sobre cambio de condición de equipos Mesh/Winbox en comodato y fecha de ejecución (01 del próximo mes o 48 h).",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Llamadas · Cambio de oferta y SLA de cambio de plan",
    requiresIdentityValidation: true,
    requiresToken: true,
    customerName: "Valeria Quispe",
    customerAge: 31,
    attitude:
      "Exigente con los detalles del precio y equipos; se molesta si le cambian condiciones sin avisarle o si no le explican cuándo se aplica el cambio.",
    publicContext:
      "Cliente llama para evaluar un cambio de plan (reducir o subir velocidad) y tiene un equipo Mesh en comodato.",
    openingLine:
      "Buenas tardes, estoy llamando porque quiero hacer un cambio de plan de mi internet y saber cómo funciona.",
    hidden: {
      isOwner: true,
      dni: "46781239",
      address: "Calle Los Cipreses 245, Surco",
      district: "Santiago de Surco",
      plan: "WIN Fibra 1000 Mbps + 1 Mesh en comodato (S/ 109.00/mes)",
      lastBillAmount: "S/ 109.00",
      sva: "Mesh en comodato",
      recentSuspension: "No",
      tokenCode: "518392",
      reasonDetail:
        "Quiere bajar al plan de 300 Mbps porque siente que paga mucho; si le explican bien el riesgo de perder comodato del Mesh o le proponen alternativa, evalúa.",
      acceptanceCondition:
        "Que el asesor advierta sobre modificación de beneficios/Mesh en comodato (puede pasar a alquiler o perderse), explique que aplica desde el 01 del próximo mes (o 48 h en upgrade), valide identidad y entregue código de CRM antes de derivar a encuesta.",
    },
    focusCriteria: ["identification", "validation", "knowledge_speech", "closing_survey"],
  },
  {
    id: "informacion-general",
    title: "Información general",
    description:
      "Consultas informativas sobre medios de pago, cobertura 2.4 GHz vs. 5 GHz, cambio de clave WiFi y uso de App Mi WIN / Mi Portal WIN.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Llamadas · Consultas generales y App Mi WIN",
    requiresIdentityValidation: false,
    requiresToken: false,
    customerName: "Raúl Chávez",
    customerAge: 52,
    attitude:
      "Colaborativo al inicio, pero se impacienta si usan tecnicismos (ONT, router, 5 GHz sin explicar) o si lo ponen en espera sin motivo en una consulta simple.",
    publicContext:
      "Cliente llama con dudas generales sobre cómo cambiar su contraseña WiFi y por qué en su cuarto la señal va más lento que en la sala.",
    openingLine:
      "Aló, buenos días. Quisiera hacer una consulta rápida sobre mi WiFi y cómo cambiar la clave desde el celular.",
    hidden: {
      isOwner: true,
      dni: "09843211",
      address: "Av. Brasil 2410, Pueblo Libre",
      district: "Pueblo Libre",
      plan: "WIN Fibra 600 Mbps",
      lastBillAmount: "S/ 89.00",
      sva: "Ninguno",
      recentSuspension: "No",
      tokenCode: "194028",
      reasonDetail:
        "Solo requiere orientación clara sobre banda 5 GHz (3 a 5 m, mayor velocidad) vs. 2.4 GHz (5 a 7 m) y pasos en App Mi WIN -> Smart WiFi -> Personaliza tu red.",
      acceptanceCondition:
        "Que el asesor NO realice esperas innecesarias ni pida validación confidencial innecesaria, explique sin tecnicismos, oriente en App Mi WIN, verifique comprensión con pregunta cerrada y derive a encuesta.",
    },
    focusCriteria: ["greeting", "professionalism", "hold_times", "closing_survey"],
  },
  {
    id: "validacion-identidad",
    title: "Validación de identidad / token",
    description:
      "Solicitud de variación o cambio de teléfono/correo donde el titular o un tercero debe superar preguntas de seguridad y código de 6 dígitos (máx. 3 intentos).",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Llamadas · Validación de N° de contacto y Token de verificación",
    requiresIdentityValidation: true,
    requiresToken: true,
    customerName: "Camila Torres",
    customerAge: 28,
    attitude:
      "Llama desde un número distinto al registrado pidiendo actualizar su teléfono y cambiar su contraseña WiFi; desconfía de las preguntas de seguridad hasta que le expliquen que protegen su servicio.",
    publicContext:
      "Cliente llama desde un número nuevo solicitando actualizar su número de contacto y modificar datos del contrato.",
    openingLine:
      "Hola, buenas tardes. Estoy llamando desde otro número porque cambié de celular y quiero actualizar mis datos.",
    hidden: {
      isOwner: true,
      dni: "70451289",
      address: "Jr. Salaverry 890, Magdalena del Mar",
      district: "Magdalena del Mar",
      plan: "WIN Fibra 600 Mbps",
      lastBillAmount: "S/ 89.00",
      sva: "DGO",
      recentSuspension: "No",
      tokenCode: "642815",
      reasonDetail:
        "Si el asesor no explica por qué pide las preguntas de seguridad, se resiste. Si el asesor aplica el speech de prevención contra terceros y envía el token a teléfono/correo, proporciona el código correcto.",
      acceptanceCondition:
        "Que el asesor aplique preguntas de validación completas, explique que previenen afectación por terceros si se resiste, solicite el dispositivo para el código de 6 dígitos, entregue código de solicitud CRM y cierre con encuesta.",
    },
    focusCriteria: ["validation", "empathy", "knowledge_speech", "closing_survey"],
  },
  {
    id: "queja-reclamo",
    title: "Queja / Reclamo",
    description:
      "Cliente incómodo que pide registrar reclamo o Libro de Reclamaciones; requiere contención, sondeo previo, atención en línea (NO derivar a web) y validación completa.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo Cliente Difícil · Queja, reclamo o Libro de Reclamaciones",
    requiresIdentityValidation: true,
    requiresToken: false,
    customerName: "Eduardo Navarro",
    customerAge: 47,
    attitude:
      "Llega ya molesto (Nivel 3) por una mala atención previa y exige el Libro de Reclamaciones; escala a Nivel 4–5 si intentan derivarlo a la web o no lo escuchan.",
    publicContext:
      "Cliente llama muy incómodo porque reportó lentitud hace días, siente que no le resolvieron y quiere registrar un reclamo formal.",
    openingLine:
      "Buenas tardes, ya es la tercera vez que llamo por el mismo problema y quiero que me pasen el Libro de Reclamaciones de una vez.",
    hidden: {
      isOwner: true,
      dni: "10548723",
      address: "Av. La Marina 1420, San Miguel",
      district: "San Miguel",
      plan: "WIN Fibra Gamer 1000 Mbps",
      lastBillAmount: "S/ 139.00",
      sva: "Ninguno",
      recentSuspension: "No",
      tokenCode: "903147",
      reasonDetail:
        "Insiste en registrar el reclamo si no lo contienen primero; si el asesor lo atiende en la llamada (sin mandarlo a web), valida los 6 datos del titular y confirma el dictado completo, se calma.",
      acceptanceCondition:
        "Que el asesor contenga con empatía, sondeé el inconveniente sin derivar a la web, valide los datos del titular, consulte si culminó el dictado de su solicitud, confirme comprensión y derive a encuesta.",
    },
    focusCriteria: ["empathy", "validation", "knowledge_speech", "closing_survey"],
  },
  {
    id: "suspension-temporal",
    title: "Suspensión temporal",
    description:
      "Solicitud de suspensión temporal por viaje o motivo personal; control de plazo normativo OSIPTEL (mín. 15 días, máx. 60 días) e impacto en facturación.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Gestiones · Suspensión temporal (15 a 60 días)",
    requiresIdentityValidation: true,
    requiresToken: true,
    customerName: "Patricia Benítez",
    customerAge: 35,
    attitude:
      "Inicia amable pidiendo suspender su servicio por 10 días (por viaje); se molesta si le niegan sin explicarle la normativa OSIPTEL de mínimo 15 y máximo 60 días.",
    publicContext:
      "Cliente titular llama para suspender temporalmente su servicio de internet porque saldrá de viaje.",
    openingLine:
      "Hola, buenos días. Voy a salir de viaje y necesito suspender temporalmente mi internet por 10 días.",
    hidden: {
      isOwner: true,
      dni: "45129834",
      address: "Calle Schell 410, Dpto. 701, Miraflores",
      district: "Miraflores",
      plan: "WIN Fibra 600 Mbps",
      lastBillAmount: "S/ 89.00",
      sva: "Ninguno",
      recentSuspension: "No",
      tokenCode: "317490",
      reasonDetail:
        "Al saber que el mínimo por normativa OSIPTEL es 15 días calendario y máximo 60 días, acepta suspender por 15 días (del 1 al 16 del próximo mes). Necesita saber cómo se ajusta su recibo.",
      acceptanceCondition:
        "Que el asesor informe el plazo OSIPTEL (15 a 60 días), valide identidad y token de 6 dígitos, solicite fecha inicio/fin, explique el ajuste en recibo según corte del día 12, entregue código CRM y derive a encuesta.",
    },
    focusCriteria: ["knowledge_speech", "validation", "identification", "closing_survey"],
  },
  {
    id: "traslado",
    title: "Traslado",
    description:
      "Solicitud de mudanza/traslado: validación de cobertura en nueva dirección, piso máximo 7, plazo 24 h, costo S/ 1.00 o gestión en distrito con restricciones.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Gestiones · Mudanza y Traslado de servicio",
    requiresIdentityValidation: true,
    requiresToken: true,
    customerName: "Marco Antonio Silva",
    customerAge: 33,
    attitude:
      "Tranquilo al inicio, pero se preocupa y exige claridad si no le preguntan dirección exacta, tipo de vivienda y piso, o si no le dan plazo y costo exactos.",
    publicContext:
      "Cliente titular llama antes de mudarse para solicitar el traslado de su servicio de fibra óptica a su nuevo departamento.",
    openingLine:
      "Buenas tardes, me estoy mudando la próxima semana y quiero solicitar el traslado de mi servicio de internet.",
    hidden: {
      isOwner: true,
      dni: "44901235",
      address: "Av. Angamos Este 1550, Surquillo (actual) -> Calle José Gálvez 320, Miraflores, piso 5",
      district: "Surquillo / Miraflores",
      plan: "WIN Fibra 600 Mbps",
      lastBillAmount: "S/ 89.00",
      sva: "Ninguno",
      recentSuspension: "No",
      tokenCode: "825614",
      reasonDetail:
        "Se muda a un departamento en piso 5 en Miraflores (con horario restringido L–V 8 AM a 5 PM). Quiere saber costo (S/ 1.00 en recibo) y plazo (24 h calendario).",
      acceptanceCondition:
        "Que el asesor valide identidad y token, solicite dirección exacta, tipo de vivienda, piso (máx. 7) y referencia, informe plazo (24 h) y costo (S/ 1.00), coordine horario si aplica, entregue código CRM y derive a encuesta.",
    },
    focusCriteria: ["identification", "validation", "knowledge_speech", "closing_survey"],
  },
  {
    id: "baja",
    title: "Baja",
    description:
      "Cliente que solicita cancelación del servicio; requiere contención, sondeo del motivo, horario de Fidelizaciones (L–S 9 a.m. a 9 p.m.), validación y speech de recojo de equipos.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "Protocolo de Transferencias · Fidelizaciones y Recojo de equipos",
    requiresIdentityValidation: true,
    requiresToken: true,
    customerName: "Gabriela Rojas",
    customerAge: 42,
    attitude:
      "Inicia decidida a cancelar por un problema de intermitencia reciente; sube rápido a Nivel 4–5 si siente que la ignoran o no le dan solución ni horario claro de Fidelizaciones.",
    publicContext:
      "Cliente titular llama solicitando la baja total de su servicio de internet.",
    openingLine:
      "Buenas tardes, estoy llamando porque quiero dar de baja mi servicio de internet WIN.",
    hidden: {
      isOwner: true,
      dni: "40318295",
      address: "Av. Petit Thouars 3100, San Isidro",
      district: "San Isidro",
      plan: "WIN Fibra 1000 Mbps + 1 Mesh",
      lastBillAmount: "S/ 109.00",
      sva: "1 Mesh",
      recentSuspension: "No",
      tokenCode: "276451",
      reasonDetail:
        "Tuvo cortes en las tardes esta semana y siente que paga mucho. Si el asesor muestra empatía real, sondea el inconveniente, valida identidad/token y deriva correctamente a Fidelizaciones (o explica horario L-S 9am-9pm y cargos por no devolución de equipos S/250 router / S/450 Mesh si pregunta), acepta.",
      acceptanceCondition:
        "Que el asesor contenga con empatía, sondeé el inconveniente antes de transferir, valide identidad y token, aplique el protocolo de Fidelizaciones (transferencia 1 min o registro en horario L–S 9am–9pm) y cierre derivando a encuesta o transferencia.",
    },
    focusCriteria: ["empathy", "identification", "validation", "knowledge_speech"],
  },
  {
    id: "soporte-tecnico",
    title: "Soporte técnico (1ra Línea / DGO)",
    description:
      "Descartes de primera línea por lentitud, intermitencia, router Huawei/ONT o fallas en SVA DGO; validación, reinicio guiado y ticket/VT cuando amerita.",
    suggestedLevel: "Progresivo (Nivel 1 → 5)",
    protocolRef: "PR.ATCVOZ.018 Soporte 1ra Línea Huawei · PR.ATCVOZ.015 SVA DGO",
    requiresIdentityValidation: true,
    requiresToken: false,
    customerName: "Carlos Huamán",
    customerAge: 34,
    attitude:
      "Colaborativo al inicio reportando cortes o lentitud en su WiFi y DGO; se frustra si usan tecnicismos (ONT, CTO, Patch Cord) o si no siguen los descartes antes de derivar.",
    publicContext:
      "Cliente titular llama reportando lentitud en su internet y problemas para ingresar a DGO en su televisor.",
    openingLine:
      "Buenas tardes, estoy llamando porque mi internet está muy lento desde ayer y además no me carga DGO en el televisor.",
    hidden: {
      isOwner: true,
      dni: "42918374",
      address: "Av. Javier Prado Este 4520, Dpto. 301, Surco",
      district: "Santiago de Surco",
      plan: "WIN Fibra 600 Mbps + DGO",
      lastBillAmount: "S/ 119.00",
      sva: "DGO",
      recentSuspension: "No",
      tokenCode: "591204",
      reasonDetail:
        "Las luces del router están en verde (no hay LOS rojo). Requiere descarte de distancia/banda 5 GHz vs 2.4 GHz, reinicio desde App Mi WIN (Smart WiFi) y verificación de cuenta DGO.",
      acceptanceCondition:
        "Que el asesor valide identidad, realice descartes de 1ra línea sin tecnicismos (ONT/CTO), brinde solución o genere ticket/VT con código y SLA, verifique comprensión y derive a encuesta.",
    },
    focusCriteria: ["identification", "professionalism", "knowledge_speech", "closing_survey"],
  },
];

export const ATC_SCENARIO_BY_ID: Record<string, AtcScenario> = Object.fromEntries(
  ATC_SCENARIOS.map((scenario) => [scenario.id, scenario]),
);

function c(criterionId: AtcCriterionId, score: number, evidence: string, suggestion: string): AtcCriterionScore {
  return { criterionId, score, evidence, suggestion };
}

const ATC_PT_901: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Bienvenido a WIN, te saluda Diego Salazar. ¿Con quién tengo el gusto?" },
  { at: 5, speaker: "persona", text: "Buenas tardes, con Lucía Mendoza. Llamo porque mi último recibo vino por 119 soles en vez de 89." },
  { at: 13, speaker: "advisor", text: "Comprendo tu preocupación, Lucía. Con gusto te ayudo a revisar tu recibo. Por seguridad, ¿me confirmas tu número de DNI, dirección de instalación y correo?" },
  { at: 24, speaker: "persona", text: "Sí, es 43829104, Av. Universitaria 1840 Dpto 402, San Miguel." },
  { at: 32, speaker: "advisor", text: "Gracias, Lucía. Permíteme unos instantes para validar el detalle de tu facturación en el sistema, por favor." },
  { at: 44, speaker: "advisor", text: "Gracias por tu espera, Lucía. Efectivamente hay un cobro adicional que no corresponde. Escalaré el caso con Facturación para que realicen el ajuste por Nota de Crédito en un plazo no mayor a 48 horas." },
  { at: 60, speaker: "persona", text: "Ah perfecto, ¿y dónde puedo descargar mis recibos corregidos?" },
  { at: 66, speaker: "advisor", text: "Puedes verlo en www.miportal.win.pe o desde la App Mi WIN, donde también puedes pagar con tarjeta o Yape. ¿La información brindada fue clara?" },
  { at: 78, speaker: "persona", text: "Sí, muy clara, gracias." },
  { at: 81, speaker: "advisor", text: "¡Ha sido un gusto atenderte hoy, Lucía! Te voy a transferir a una breve encuesta para que califiques tu experiencia. ¡Que tengas excelente tarde!" },
];

const ATC_PT_902: PracticeTurn[] = [
  { at: 0, speaker: "advisor", text: "Gracias por llamar a WIN, mi nombre es Andrea Paredes. ¿Con quién tengo el agrado de comunicarme?" },
  { at: 6, speaker: "persona", text: "Hola, con Marco Silva. Me mudo la otra semana y quiero trasladar mi servicio." },
  { at: 13, speaker: "advisor", text: "Qué buena noticia, Marco, entiendo que una mudanza es un gran paso. Para validar cobertura y registrar el traslado necesitamos validar tu identidad: ¿me indicas tu DNI, dirección actual y la nueva dirección exacta con piso y referencia?" },
  { at: 28, speaker: "persona", text: "Mi DNI es 44901235, vivo en Av. Angamos Este 1550 y me mudo a Calle José Gálvez 320, Miraflores, edificio piso 5." },
  { at: 40, speaker: "advisor", text: "Gracias, Marco. Te envié un código de 6 dígitos a tu correo registrado, ¿me lo dictas para continuar?" },
  { at: 48, speaker: "persona", text: "Sí, es 825614." },
  { at: 52, speaker: "advisor", text: "Perfecto. Tu nueva dirección tiene cobertura WIN y está dentro del límite de piso 7. El traslado toma aproximadamente 24 horas calendario, cuesta S/ 1.00 en tu recibo mensual y tu código de solicitud es CRM-77412. ¿Quedó clara la información?" },
  { at: 68, speaker: "persona", text: "Sí, todo claro." },
  { at: 71, speaker: "advisor", text: "Ha sido un gusto atenderte, Marco. No olvides usar la App Mi WIN. Te transfiero a una breve encuesta de satisfacción. ¡Excelente tarde!" },
];

export const ATC_PRACTICE_SESSIONS: readonly AtcPracticeSession[] = [
  {
    id: "ATC-901",
    scenarioId: "facturacion",
    advisorId: "adv-01",
    dateLabel: "Ejemplo · Facturación",
    durationSec: 88,
    outcome: "resolved",
    transcript: ATC_PT_901,
    evaluation: [
      c("greeting", 94, "Bienvenido a WIN, te saluda Diego Salazar. ¿Con quién tengo el gusto?", "Excelente saludo de 3 pasos y personalización inmediata."),
      c("empathy", 88, "Comprendo tu preocupación, Lucía. Con gusto te ayudo a revisar tu recibo.", "Buen nivel de empatía y contención sin inducir a reclamo."),
      c("professionalism", 90, "Efectivamente hay un cobro adicional que no corresponde.", "Lenguaje claro, seguro y sin tecnicismos."),
      c("hold_times", 92, "Permíteme unos instantes para validar el detalle de tu facturación en el sistema, por favor.", "Justificó la espera antes de consultar y agradeció al retomar."),
      c("identification", 85, "Con gusto te ayudo a revisar tu recibo.", "Identificó el motivo de inmediato; puedes añadir una pregunta de sondeo si tiene otra duda."),
      c("validation", 86, "Por seguridad, ¿me confirmas tu número de DNI, dirección de instalación y correo?", "Validó titularidad antes de dar detalles de la cuenta."),
      c("knowledge_speech", 90, "Escalaré el caso con Facturación para que realicen el ajuste por Nota de Crédito en un plazo no mayor a 48 horas.", "Aplicó el speech normado de Error de Facturación y entregó plazo exacto."),
      c("closing_survey", 92, "¿La información brindada fue clara?", "Cerró con pregunta cerrada, fomentó App Mi WIN y derivó a encuesta."),
    ],
    improvements: [
      {
        instead: "No entregar el código de solicitud tras escalar el ajuste",
        tryThis: "“Tu código de solicitud registrado es el CRM-XXXX para tu seguimiento.”",
      },
      {
        instead: "Omitir validar si hubo cambios recientes en el plan",
        tryThis: "“¿Llegaste a contratar algún servicio adicional como FONOWIN o WINTV?”",
      },
      {
        instead: "Cerrar sin recordar el ciclo de facturación",
        tryThis: "“Recuerda que tus recibos se emiten los días 12 y vencen el 28 de cada mes.”",
      },
    ],
  },
  {
    id: "ATC-902",
    scenarioId: "traslado",
    advisorId: "adv-02",
    dateLabel: "Ejemplo · Traslado",
    durationSec: 76,
    outcome: "resolved",
    transcript: ATC_PT_902,
    evaluation: [
      c("greeting", 95, "Gracias por llamar a WIN, mi nombre es Andrea Paredes. ¿Con quién tengo el agrado de comunicarme?", "Cumplió los 3 pasos del saludo oficial."),
      c("empathy", 86, "Qué buena noticia, Marco, entiendo que una mudanza es un gran paso.", "Muy buena conexión inicial con el cliente."),
      c("professionalism", 90, "Tu nueva dirección tiene cobertura WIN y está dentro del límite de piso 7.", "Explicación directa y segura."),
      c("hold_times", 88, "Perfecto. Tu nueva dirección tiene cobertura WIN...", "Flujo ágil sin esperas innecesarias."),
      c("identification", 88, "¿me indicas tu DNI, dirección actual y la nueva dirección exacta con piso y referencia?", "Solicitó los datos clave de traslado."),
      c("validation", 94, "Te envié un código de 6 dígitos a tu correo registrado, ¿me lo dictas para continuar?", "Aplicó validación de identidad y token de 6 dígitos."),
      c("knowledge_speech", 92, "El traslado toma aproximadamente 24 horas calendario, cuesta S/ 1.00 en tu recibo mensual y tu código de solicitud es CRM-77412.", "Informó plazo, costo y código CRM completo."),
      c("closing_survey", 90, "Te transfiero a una breve encuesta de satisfacción.", "Verificó comprensión, recomendó App Mi WIN y derivó a encuesta."),
    ],
    improvements: [
      {
        instead: "No consultar restricciones horarias del edificio en Miraflores",
        tryThis: "“¿Cuál es el horario permitido en tu edificio para realizar trabajos técnicos?”",
      },
      {
        instead: "No recordar presencia de mayor de edad para la visita",
        tryThis: "“Recuerda que debe estar una persona mayor de edad con su DNI para recibir al técnico.”",
      },
      {
        instead: "No confirmar si ya tiene fecha exacta de mudanza",
        tryThis: "“¿Para qué fecha deseas agendar la visita técnica?”",
      },
    ],
  },
];

export const ATC_SESSION_BY_ID: Record<string, AtcPracticeSession> = Object.fromEntries(
  ATC_PRACTICE_SESSIONS.map((session) => [session.id, session]),
);
