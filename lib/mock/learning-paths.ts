import type {
  CertificationRecord,
  LearningPath,
} from "@/lib/domain/learning-paths";

/**
 * Rutas de aprendizaje simuladas para Academia Comercial y Academia ATC (RFC-0025).
 */
export const LEARNING_PATHS: readonly LearningPath[] = [
  {
    id: "comercial-n1",
    academy: "comercial",
    academyLabel: "Comercial",
    level: "Nivel 1",
    title: "Comercial Nivel 1",
    description: "Fundamentos de la llamada comercial WIN: apertura, descubrimiento, oferta, objeciones y certificación base.",
    modules: [
      {
        id: "com-n1-intro",
        title: "Introducción",
        description: "Estructura de la llamada comercial y saludo efectivo.",
        status: "completed",
        href: "/entrenador",
      },
      {
        id: "com-n1-desc",
        title: "Descubrimiento",
        description: "Preguntas clave para detectar necesidades del hogar y uso real.",
        status: "completed",
        href: "/entrenador/sesion/per-indeciso",
      },
      {
        id: "com-n1-oferta",
        title: "Oferta",
        description: "Presentación de valor y beneficios de WIN Fibra frente al plan actual.",
        status: "completed",
        href: "/entrenador/sesion/per-precio",
      },
      {
        id: "com-n1-obj",
        title: "Objeciones",
        description: "Manejo de objeciones de precio, permanencia y desconfianza.",
        status: "in_progress",
        href: "/entrenador/sesion/per-precio",
      },
      {
        id: "com-n1-cert",
        title: "Certificación",
        description: "Evaluación oficial en Modo Examen para certificar Comercial Nivel 1.",
        status: "pending",
        href: "/entrenador/sesion/per-precio?modo=examen",
        isCertificationGate: true,
      },
    ],
  },
  {
    id: "comercial-n2",
    academy: "comercial",
    academyLabel: "Comercial",
    level: "Nivel 2",
    title: "Comercial Nivel 2",
    description: "Técnicas avanzadas de venta consultiva: upselling, cross selling y competencia.",
    modules: [
      {
        id: "com-n2-up",
        title: "Upselling",
        description: "Migración a planes de mayor velocidad y valor mensual.",
        status: "completed",
        href: "/entrenador/sesion/per-remoto",
      },
      {
        id: "com-n2-cross",
        title: "Cross Selling",
        description: "Incorporación de servicios complementarios y valor agregado.",
        status: "pending",
        href: "/entrenador/sesion/per-indeciso",
      },
      {
        id: "com-n2-comp",
        title: "Competencia",
        description: "Argumentación frente a ofertas de otros operadores sin descalificar.",
        status: "pending",
        href: "/entrenador/sesion/per-competencia",
      },
      {
        id: "com-n2-cert",
        title: "Certificación",
        description: "Evaluación oficial en Modo Examen para certificar Comercial Nivel 2.",
        status: "pending",
        href: "/entrenador/sesion/per-competencia?modo=examen",
        isCertificationGate: true,
      },
    ],
  },
  {
    id: "atc-n1",
    academy: "atc",
    academyLabel: "ATC",
    level: "Nivel 1",
    title: "ATC Nivel 1",
    description: "Estándares operativos de Atención al Cliente: protocolo, validación y facturación.",
    modules: [
      {
        id: "atc-n1-proto",
        title: "Protocolo",
        description: "Saludo WIN en menos de 4 segundos, empatía y cierre con encuesta.",
        status: "completed",
        href: "/entrenador-atc/sesion/informacion-general",
      },
      {
        id: "atc-n1-val",
        title: "Validación",
        description: "Validación de titularidad, preguntas de seguridad y token de verificación.",
        status: "completed",
        href: "/entrenador-atc/sesion/validacion-identidad",
      },
      {
        id: "atc-n1-fact",
        title: "Facturación",
        description: "Ciclo 12/28, consulta de saldo, medios de pago y notas de crédito.",
        status: "pending",
        href: "/entrenador-atc/sesion/facturacion",
      },
      {
        id: "atc-n1-cert",
        title: "Certificación",
        description: "Evaluación oficial en Modo Examen para certificar ATC Nivel 1.",
        status: "pending",
        href: "/entrenador-atc/sesion/facturacion?modo=examen",
        isCertificationGate: true,
      },
    ],
  },
  {
    id: "atc-n2",
    academy: "atc",
    academyLabel: "ATC",
    level: "Nivel 2",
    title: "ATC Nivel 2",
    description: "Contención emocional y gestión de escenarios complejos en Atención al Cliente.",
    modules: [
      {
        id: "atc-n2-molesto",
        title: "Cliente Molesto",
        description: "Contención inicial, escucha activa y manejo de tonos elevados.",
        status: "pending",
        href: "/entrenador-atc/sesion/soporte-tecnico",
      },
      {
        id: "atc-n2-obj",
        title: "Manejo de Objeciones",
        description: "Respuesta segura ante negativas de validación o plazos operativos.",
        status: "pending",
        href: "/entrenador-atc/sesion/suspension-temporal",
      },
      {
        id: "atc-n2-comp",
        title: "Casos Complejos",
        description: "Reclamos formales, retención temprana y escalamiento correcto.",
        status: "pending",
        href: "/entrenador-atc/sesion/reclamo",
      },
      {
        id: "atc-n2-cert",
        title: "Certificación",
        description: "Evaluación oficial en Modo Examen para certificar ATC Nivel 2.",
        status: "pending",
        href: "/entrenador-atc/sesion/baja-retencion?modo=examen",
        isCertificationGate: true,
      },
    ],
  },
];

/** Certificaciones individuales mostradas al asesor en `Mis Certificaciones`. */
export const ADVISOR_CERTIFICATIONS: readonly CertificationRecord[] = [
  {
    id: "cert-com-n1",
    name: "Asesor Comercial Certificado · Nivel 1",
    academy: "comercial",
    academyLabel: "Comercial",
    level: "Nivel 1",
    date: "2026-11-28",
    status: "En curso",
    score: 82,
  },
  {
    id: "cert-com-n2",
    name: "Especialista Comercial Consultivo · Nivel 2",
    academy: "comercial",
    academyLabel: "Comercial",
    level: "Nivel 2",
    date: "—",
    status: "Pendiente",
  },
  {
    id: "cert-atc-n1",
    name: "Especialista de Atención al Cliente · Nivel 1",
    academy: "atc",
    academyLabel: "ATC",
    level: "Nivel 1",
    date: "2026-11-30",
    status: "Aprobada",
    score: 90,
  },
  {
    id: "cert-atc-n2",
    name: "Gestión Avanzada y Contención ATC · Nivel 2",
    academy: "atc",
    academyLabel: "ATC",
    level: "Nivel 2",
    date: "2026-05-15",
    status: "Vencida",
    score: 76,
  },
];

/** Progreso simulado por asesor para la Vista Supervisor. */
export type TeamLearningProgressRow = {
  advisorId: string;
  advisorName: string;
  commercialPercent: 0 | 25 | 50 | 75 | 100;
  atcPercent: 0 | 25 | 50 | 75 | 100;
  completedModules: number;
  totalModules: number;
  certificationsObtained: number;
};

export const TEAM_LEARNING_PROGRESS: readonly TeamLearningProgressRow[] = [
  {
    advisorId: "adv-01",
    advisorName: "Rosa Huamán",
    commercialPercent: 75,
    atcPercent: 75,
    completedModules: 13,
    totalModules: 17,
    certificationsObtained: 2,
  },
  {
    advisorId: "adv-02",
    advisorName: "Diego Salazar",
    commercialPercent: 50,
    atcPercent: 50,
    completedModules: 9,
    totalModules: 17,
    certificationsObtained: 1,
  },
  {
    advisorId: "adv-03",
    advisorName: "Andrea Paredes",
    commercialPercent: 50,
    atcPercent: 25,
    completedModules: 7,
    totalModules: 17,
    certificationsObtained: 1,
  },
  {
    advisorId: "adv-04",
    advisorName: "Luis Quispe",
    commercialPercent: 25,
    atcPercent: 25,
    completedModules: 4,
    totalModules: 17,
    certificationsObtained: 0,
  },
];
