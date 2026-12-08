/**
 * Agregados simulados del mes para Insights de Atención al Cliente (ATC).
 */

export const ATC_ANALYZED_CALLS_MONTH = 1850;
export const ATC_INSIGHTS_PERIOD = "Últimos 30 días · 1,850 llamadas ATC analizadas (simuladas)";

export const ATC_SCENARIO_VOLUME: readonly { id: string; label: string; count: number }[] = [
  { id: "facturacion", label: "Facturación", count: 440 },
  { id: "consulta-saldo", label: "Consulta de saldo / deuda", count: 350 },
  { id: "soporte-tecnico", label: "Soporte técnico (1ra Línea / DGO)", count: 310 },
  { id: "informacion-general", label: "Información general", count: 290 },
  { id: "cambio-plan", label: "Cambio de plan / oferta", count: 215 },
  { id: "queja-reclamo", label: "Queja / Reclamo", count: 185 },
  { id: "traslado", label: "Traslado", count: 145 },
  { id: "validacion-identidad", label: "Validación de identidad / token", count: 95 },
  { id: "suspension-temporal", label: "Suspensión temporal", count: 70 },
  { id: "baja", label: "Baja", count: 60 },
];

export const ATC_ESCALATION_TRIGGERS: readonly { trigger: string; window: string; share: number }[] = [
  { trigger: "Espera > 60 s", window: "Sin justificar / retomar", share: 0.31 },
  { trigger: "Validación sin explicar", window: "Cliente desconoce motivo", share: 0.24 },
  { trigger: "Saludo > 4 s", window: "Sin presentación WIN", share: 0.19 },
  { trigger: "Derivar queja a web", window: "Incumple atención en línea", share: 0.16 },
  { trigger: "Tecnicismos", window: "ONT / CTO / Patch Cord", share: 0.10 },
];

export const ATC_PROTOCOL_COMPLIANCE: readonly {
  rule: string;
  compliance: number;
  note: string;
}[] = [
  { rule: "Saludo 3 pasos antes de 4 s", compliance: 0.84, note: "Marca WIN + nombre/apellido + pregunta nombre" },
  { rule: "Empatía explícita sin inducir a baja", compliance: 0.76, note: "Contención inicial antes de pedir datos" },
  { rule: "Validación Titular/Tercero y token", compliance: 0.71, note: "Mayor brecha en consultas de saldo y cambios" },
  { rule: "Tiempos de espera ≤ 60 s justificados", compliance: 0.68, note: "Principal detonante de escalamiento a Nivel 3–4" },
  { rule: "Entrega de código CRM / SAR y SLA", compliance: 0.79, note: "Plazos claros de 24 h / 48 h / 15–60 días" },
  { rule: "Pregunta cerrada + App Mi WIN + encuesta", compliance: 0.64, note: "Se omite la pregunta cerrada antes de transferir" },
];

export const ATC_TOP_PATTERNS: readonly {
  metric: string;
  top: string;
  rest: string;
  insight: string;
}[] = [
  {
    metric: "Tiempo de primer saludo",
    top: "2.1 s",
    rest: "4.8 s",
    insight: "Atienden antes del límite de 4 segundos con el saludo completo.",
  },
  {
    metric: "Personalización (uso del nombre)",
    top: "3.4 veces",
    rest: "1.2 veces",
    insight: "Llaman al cliente por su nombre durante toda la gestión.",
  },
  {
    metric: "Duración promedio de espera",
    top: "28 s",
    rest: "74 s",
    insight: "Justifican antes de mutear y nunca superan los 60 segundos.",
  },
  {
    metric: "Desescalamiento (Nivel 3–5 → 1–2)",
    top: "82%",
    rest: "44%",
    insight: "Contienen la molestia antes de solicitar validación de identidad.",
  },
  {
    metric: "Derivación efectiva a encuesta",
    top: "94%",
    rest: "61%",
    insight: "Cierran con pregunta cerrada de comprensión y encuesta.",
  },
];
