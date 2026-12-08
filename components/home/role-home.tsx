"use client";

import {
  ArrowRight,
  AudioLines,
  Award,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Drama,
  FileBarChart2,
  FileText,
  Layers,
  Plug,
  Settings,
  Sparkles,
  Trophy,
  UserCog,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { useRole } from "@/components/auth/role-context";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export type HomeMetrics = {
  commercialPersonasCount: number;
  atcScenariosCount: number;
  advisorsCount: number;
  teamRealAvg: number;
  teamPracticeAvg: number;
  teamPracticeCount: number;
  topAdvisorName: string;
  topAdvisorScore: number;
};

type ModuleCardItem = {
  key: string;
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  icon: LucideIcon;
};

export function RoleHome({ metrics }: { metrics: HomeMetrics }) {
  const { role } = useRole();

  if (role === "asesor") {
    return <AdvisorHome metrics={metrics} />;
  }
  if (role === "supervisor") {
    return <SupervisorHome metrics={metrics} />;
  }
  return <AdminHome metrics={metrics} />;
}

function AdvisorHome({ metrics }: { metrics: HomeMetrics }) {
  const cards: ModuleCardItem[] = [
    {
      key: "mi-ruta",
      href: "/mi-ruta",
      eyebrow: "Mi Capacitación",
      title: "Mi Ruta de Aprendizaje",
      description: "Avanza por Comercial Nivel 1–2 y ATC Nivel 1–2 con progreso visual y certificaciones.",
      cta: "Abrir mi ruta",
      icon: Layers,
    },
    {
      key: "comercial",
      href: "/entrenador",
      eyebrow: "Academia Comercial",
      title: "Simulador Comercial",
      description: `Practica llamadas de venta con ${metrics.commercialPersonasCount} perfiles de cliente IA y recibe retroalimentación inmediata.`,
      cta: "Entrenar Comercial",
      icon: Drama,
    },
    {
      key: "atc",
      href: "/entrenador-atc",
      eyebrow: "Academia ATC",
      title: "Simulador ATC",
      description: `Entrena atención al cliente en ${metrics.atcScenariosCount} tipos de gestión y distintos niveles de hostilidad.`,
      cta: "Entrenar ATC",
      icon: Drama,
    },
    {
      key: "practicas",
      href: "/mis-practicas",
      eyebrow: "Mi Capacitación",
      title: "Mis Prácticas",
      description: "Revisa tus sesiones recientes y retoma escenarios recomendados para reforzar tus habilidades.",
      cta: "Ver mis prácticas",
      icon: ClipboardList,
    },
    {
      key: "reportes",
      href: "/mis-reportes",
      eyebrow: "Mi Capacitación",
      title: "Mis Reportes",
      description: "Consulta tus puntajes por criterio, fortalezas detectadas y oportunidades de mejora.",
      cta: "Ver mis reportes",
      icon: FileBarChart2,
    },
    {
      key: "certificaciones",
      href: "/mis-certificaciones",
      eyebrow: "Mi Capacitación",
      title: "Mis Certificaciones",
      description: "Sigue tu avance hacia las certificaciones oficiales de Academia Comercial y Academia ATC.",
      cta: "Ver certificaciones",
      icon: Award,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Vista Asesor · Capacitación"
        title="Tu espacio de entrenamiento ATENEA"
        description="Enfócate en practicar tus llamadas en las academias Comercial y ATC, revisar tus reportes y avanzar hacia tus certificaciones."
        meta={<Badge tone="ready">Modo Asesor</Badge>}
        actions={
          <ButtonLink href="/entrenador" icon={<Drama aria-hidden="true" className="size-4" />}>
            Iniciar práctica Comercial
          </ButtonLink>
        }
      />

      <section aria-label="Resumen del asesor" className="grid grid-cols-3 gap-md max-[900px]:grid-cols-1">
        <StatCard emphasis="hero" label="Academias habilitadas" value="2" detail="Comercial y ATC operativas" />
        <StatCard label="Escenarios disponibles" value={`${metrics.commercialPersonasCount + metrics.atcScenariosCount}`} detail={`${metrics.commercialPersonasCount} Comercial · ${metrics.atcScenariosCount} ATC`} />
        <StatCard label="Meta de certificación" value="85/100" detail="Promedio mínimo requerido por academia" />
      </section>

      <ModuleGrid items={cards} />
    </>
  );
}

function SupervisorHome({ metrics }: { metrics: HomeMetrics }) {
  const cards: ModuleCardItem[] = [
    {
      key: "equipo",
      href: "/supervisor/equipo",
      eyebrow: "Seguimiento",
      title: "Equipo",
      description: `Visualiza resultados, brechas y evolución de los ${metrics.advisorsCount} asesores del equipo.`,
      cta: "Ver equipo",
      icon: UsersRound,
    },
    {
      key: "asignaciones",
      href: "/supervisor/asignaciones",
      eyebrow: "Seguimiento",
      title: "Asignaciones",
      description: "Asigna escenarios de práctica según las brechas prioritarias detectadas en cada asesor.",
      cta: "Gestionar asignaciones",
      icon: ClipboardCheck,
    },
    {
      key: "reporte-practicas",
      href: "/llamadas",
      eyebrow: "Seguimiento",
      title: "Reporte de Prácticas",
      description: "Analiza llamadas reales y sesiones evaluadas con evidencia textual por criterio.",
      cta: "Ver reportes",
      icon: AudioLines,
    },
    {
      key: "coaching",
      href: "/coaching",
      eyebrow: "Seguimiento",
      title: "Coaching",
      description: "Mapa de habilidades del equipo, comparativa real vs. práctica y tendencias semanales.",
      cta: "Abrir coaching",
      icon: UsersRound,
    },
    {
      key: "rutas-supervisor",
      href: "/supervisor/rutas",
      eyebrow: "Seguimiento",
      title: "Progreso de Rutas",
      description: "Monitorea el porcentaje de avance de tu equipo en las rutas de aprendizaje Comercial y ATC.",
      cta: "Ver progreso de rutas",
      icon: Layers,
    },
    {
      key: "certificaciones",
      href: "/certificaciones",
      eyebrow: "Seguimiento",
      title: "Seguimiento de Certificaciones",
      description: "Monitorea qué asesores están certificados, en curso o pendientes en Comercial y ATC.",
      cta: "Ver certificaciones",
      icon: Award,
    },
    {
      key: "ranking",
      href: "/supervisor/ranking",
      eyebrow: "Seguimiento",
      title: "Ranking",
      description: `Leaderboard del equipo. Líder actual: ${metrics.topAdvisorName} (${metrics.topAdvisorScore}/100).`,
      cta: "Ver ranking",
      icon: Trophy,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Vista Supervisor · Seguimiento"
        title="Dashboard de Supervisión"
        description="Supervisa resultados reales y de práctica, identifica brechas del equipo, asigna entrenamientos y da seguimiento a la evolución."
        meta={<Badge tone="note">Modo Supervisor</Badge>}
        actions={
          <ButtonLink href="/coaching" icon={<UsersRound aria-hidden="true" className="size-4" />}>
            Abrir panel de Coaching
          </ButtonLink>
        }
      />

      <section aria-label="Resumen de supervisión" className="grid grid-cols-4 gap-md max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard emphasis="hero" label="Promedio real del equipo" value={`${metrics.teamRealAvg}/100`} detail={`${metrics.advisorsCount} asesores activos`} />
        <StatCard label="Promedio en práctica" value={`${metrics.teamPracticeAvg}/100`} detail="Misma rúbrica de evaluación" />
        <StatCard label="Prácticas del equipo" value={`${metrics.teamPracticeCount}`} detail="Últimos 30 días" />
        <StatCard label="Líder del ranking" value={`${metrics.topAdvisorScore}/100`} detail={metrics.topAdvisorName} />
      </section>

      <ModuleGrid items={cards} />
    </>
  );
}

function AdminHome({ metrics }: { metrics: HomeMetrics }) {
  const cards: ModuleCardItem[] = [
    {
      key: "academias",
      href: "/entrenador",
      eyebrow: "Academias",
      title: "Simuladores Comercial y ATC",
      description: "Acceso completo a ambos simuladores operativos para validación funcional y pruebas.",
      cta: "Ir a Comercial",
      icon: Drama,
    },
    {
      key: "protocolos",
      href: "/admin/protocolos",
      eyebrow: "Contenido y Calidad",
      title: "Protocolos",
      description: "Consulta los protocolos oficiales cargados (Protocolo ATC V.02 y lineamientos vigentes).",
      cta: "Ver protocolos",
      icon: FileText,
    },
    {
      key: "calidad",
      href: "/llamadas",
      eyebrow: "Contenido y Calidad",
      title: "Calidad",
      description: "Auditoría de llamadas, evidencia por criterio e insights de desempeño comercial y ATC.",
      cta: "Abrir Calidad",
      icon: AudioLines,
    },
    {
      key: "rubricas",
      href: "/admin/rubricas",
      eyebrow: "Contenido y Calidad",
      title: "Rúbricas",
      description: "Estructura oficial de criterios y ponderaciones para Comercial y ATC.",
      cta: "Ver rúbricas",
      icon: Layers,
    },
    {
      key: "escenarios",
      href: "/admin/escenarios",
      eyebrow: "Contenido y Calidad",
      title: "Escenarios y Personas IA",
      description: `${metrics.commercialPersonasCount} personas comerciales y ${metrics.atcScenariosCount} escenarios ATC configurados.`,
      cta: "Ver escenarios",
      icon: Sparkles,
    },
    {
      key: "conocimiento",
      href: "/admin/conocimiento",
      eyebrow: "Contenido y Calidad",
      title: "Repositorio de Conocimiento",
      description: "Estructura corporativa de conocimiento en conocimiento/ (manuales, pautas y audios).",
      cta: "Ver repositorio",
      icon: BookOpen,
    },
    {
      key: "usuarios",
      href: "/admin/usuarios",
      eyebrow: "Administración",
      title: "Usuarios y Matriz de Roles",
      description: "Control de perfiles Administrador, Supervisor y Asesor con matriz de permisos.",
      cta: "Gestionar roles",
      icon: UserCog,
    },
    {
      key: "configuraciones",
      href: "/admin/configuraciones",
      eyebrow: "Administración",
      title: "Configuraciones e Integraciones",
      description: "Parámetros de plataforma, estado de ElevenLabs, OpenAI, OpenRouter y LiveKit.",
      cta: "Ver configuraciones",
      icon: Settings,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Vista Administrador · Acceso Total"
        title="Consola de Administración ATENEA"
        description="Control integral de academias, protocolos, calidad, rúbricas, escenarios, repositorio de conocimiento, usuarios e integraciones."
        meta={<Badge tone="orange">Modo Administrador</Badge>}
        actions={
          <ButtonLink href="/admin/usuarios" icon={<UserCog aria-hidden="true" className="size-4" />}>
            Matriz de Roles y Permisos
          </ButtonLink>
        }
      />

      <section aria-label="Resumen administrativo" className="grid grid-cols-4 gap-md max-[1100px]:grid-cols-2 max-[560px]:grid-cols-1">
        <StatCard emphasis="hero" label="Perfiles activos" value="3" detail="Administrador · Supervisor · Asesor" />
        <StatCard label="Academias operativas" value="2" detail="Comercial y ATC" />
        <StatCard label="Escenarios totales" value={`${metrics.commercialPersonasCount + metrics.atcScenariosCount}`} detail="Sin alterar evaluadores" />
        <StatCard label="Integraciones" value="4" detail="ElevenLabs · OpenAI · OpenRouter · LiveKit" />
      </section>

      <ModuleGrid items={cards} />

      <div className="pt-xl">
        <Card
          eyebrow="Atajos operativos"
          title="Accesos directos adicionales"
          description="Navega rápidamente a los módulos complementarios de administración."
          action={<Plug aria-hidden="true" className="size-5 text-win-orange-deep" />}
        >
          <div className="flex flex-wrap gap-sm">
            <ButtonLink href="/entrenador-atc" variant="secondary" size="sm">
              Simulador ATC
            </ButtonLink>
            <ButtonLink href="/admin/rutas" variant="secondary" size="sm">
              Administración de Rutas
            </ButtonLink>
            <ButtonLink href="/admin/certificaciones" variant="secondary" size="sm">
              Administración de Certificaciones
            </ButtonLink>
            <ButtonLink href="/admin/personas-ia" variant="secondary" size="sm">
              Personas IA
            </ButtonLink>
            <ButtonLink href="/certificaciones" variant="secondary" size="sm">
              Certificaciones
            </ButtonLink>
            <ButtonLink href="/admin/integraciones" variant="secondary" size="sm">
              Integraciones
            </ButtonLink>
            <ButtonLink href="/coaching" variant="secondary" size="sm">
              Vista Coaching
            </ButtonLink>
          </div>
        </Card>
      </div>
    </>
  );
}

function ModuleGrid({ items }: { items: readonly ModuleCardItem[] }) {
  return (
    <section aria-label="Módulos disponibles" className="grid grid-cols-2 gap-md pt-xl max-[900px]:grid-cols-1">
      {items.map((module) => {
        const Icon = module.icon;
        return (
          <Card
            key={module.key}
            eyebrow={module.eyebrow}
            title={module.title}
            description={module.description}
            action={<Icon aria-hidden="true" className="size-6 text-win-orange-deep" />}
          >
            <div>
              <ButtonLink
                href={module.href}
                variant="secondary"
                size="sm"
                icon={<ArrowRight aria-hidden="true" className="size-3.5" />}
              >
                {module.cta}
              </ButtonLink>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
