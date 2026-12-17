# BITÁCORA MAESTRA DE EVOLUCIÓN — ROLEPLAY WIN IA

**Versión actual del documento:** `1.1`  
**Fecha de creación:** `2026-11-30`  
**Última actualización:** `2026-12-01`  
**Documento origen:** Consolidación y evolución formal de [DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md) (`RFC-0015`).

> [!IMPORTANT]
> **REGLA OBLIGATORIA DE GOBERNANZA**
> Cada vez que se implemente un cambio, corrección, hallazgo o mejora (planificada o espontánea), se debe actualizar **inmediatamente** esta Bitácora Maestra. Ningún cambio debe quedar fuera del documento.

---

## SECCIÓN 1: ROADMAP OFICIAL

### Sprint 1 — Base Comercial y Repositorio Corporativo de Conocimiento
| ID | Tarea | Estado | Responsable | Fecha | Prioridad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S1-01 | Extracción standalone de la aplicación Next.js 16 (Comercial) | Implementado | Equipo Dev / IA | 2026-11-23 | CRÍTICA |
| S1-02 | Módulos Comerciales: Inicio (`/`), Llamadas (`/llamadas`), Insights (`/llamadas/insights`), Simulador (`/entrenador`), Coaching (`/coaching`) | Implementado | Equipo Dev / IA | 2026-11-23 | CRÍTICA |
| S1-03 | Integraciones IA Comerciales: Voz ElevenLabs (`/api/voice/*`), Evaluador OpenRouter (`/api/evaluate`), Coach en vivo OpenAI (`/api/coach/*`) | Implementado | Equipo Dev / IA | 2026-11-23 | CRÍTICA |
| S1-04 | Inicialización del repositorio corporativo `conocimiento/` y plantillas (`RFC-0001`) | Implementado | Equipo Dev / IA | 2026-11-23 | ALTA |

### Sprint 2 — Panel Local, Análisis Documental ATC y Base Simulador ATC
| ID | Tarea | Estado | Responsable | Fecha | Prioridad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S2-01 | Rediseño del panel de acceso local `index.html` con semáforo, timeout y guía de recuperación (`RFC-0008`) | Implementado | Equipo Dev / IA | 2026-11-25 | CRÍTICA |
| S2-02 | Definición del punto de carga de conocimiento ATC (`GUIA_CARGA_CONOCIMIENTO_ATC.md`, `RFC-0009`) | Implementado | Equipo Dev / IA | 2026-11-25 | ALTA |
| S2-03 | Análisis integral del Protocolo ATC V.02 y diseño preliminar del Simulador ATC (`RFC-0010`) | Implementado | Equipo Dev / IA | 2026-11-25 | ALTA |
| S2-04 | Creación del módulo Simulador ATC en navegación (`/entrenador-atc`, `RFC-0011`) | Implementado | Equipo Dev / IA | 2026-11-25 | ALTA |
| S2-05 | Separación de vista asesor vs. capa documental interna en `/entrenador-atc` (`RFC-0012`) | Implementado | Equipo Dev / IA | 2026-11-25 | ALTA |
| S2-06 | Análisis de Pauta de Calidad ATC (`PAUTA_CALIDAD_ATC_V01.xlsx`) y modelo de evaluación (`RFC-0013`) | Implementado | Equipo Dev / IA | 2026-11-25 | CRÍTICA |

### Sprint 3 — Implementación Funcional del Simulador, Coach y Evaluador ATC
| ID | Tarea | Estado | Responsable | Fecha | Prioridad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S3-01 | Rúbrica tipada ATC y catálogo de escenarios/niveles (`lib/domain/atc-rubric.ts`, `lib/domain/atc-trainer.ts`) | Implementado | Equipo Dev / IA | 2026-11-27 | CRÍTICA |
| S3-02 | Sesión de voz en vivo ATC (`/entrenador-atc/sesion/[scenarioId]`) y reportes (`/entrenador-atc/reportes/[sessionId]`) | Implementado | Equipo Dev / IA | 2026-11-27 | CRÍTICA |
| S3-03 | Coach en vivo ATC (`/api/coach/atc`, `lib/coach/atc-*`, `components/trainer/atc-coach-panel.tsx`) | Implementado | Equipo Dev / IA | 2026-11-27 | ALTA |
| S3-04 | Evaluador IA ATC (`/api/evaluate/atc`, `lib/evaluator/atc-*`, `lib/voice/atc-report.ts`) | Implementado | Equipo Dev / IA | 2026-11-27 | CRÍTICA |
| S3-05 | Análisis de llamadas ATC (`/llamadas/atc/[id]`, `lib/mock/atc-calls.ts`, `lib/mock/atc-insights.ts`) | Implementado | Equipo Dev / IA | 2026-11-27 | ALTA |
| S3-06 | Configuración de agentes de voz ATC en ElevenLabs (`lib/voice/atc-agents.generated.json`) | En Pruebas | Equipo Dev / Operación | 2026-11-30 | ALTA |

### Sprint 4 — Ingesta de Conocimiento Real ATC y Gobernanza
| ID | Tarea | Estado | Responsable | Fecha | Prioridad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S4-01 | Bitácora Maestra de Evolución y control formal de cambios (`RFC-0015`) | Implementado | Equipo Dev / IA | 2026-11-30 | CRÍTICA |
| S4-02 | Validación de acceso y transcripción de 21 llamadas reales ATC `.wav` (`RFC-0014A`) | En Análisis | Equipo Dev / IA | 2026-11-30 | ALTA |
| S4-03 | Organización de `manuales-procesos`, eliminación de duplicados e `INDICE_PROCESOS_ATC.md` (`RFC-0016`) | Implementado | Equipo Dev / IA | 2026-11-30 | ALTA |
| S4-04 | Cierre de vacíos críticos de Pauta de Calidad ATC (pesos globales $W_1, W_2, W_3$, escala por atributo, nota mínima) | Pendiente | Calidad ATC / Producto | 2026-11-30 | CRÍTICA |
| S4-05 | Cierre de vacíos del Protocolo ATC (placeholders `S/ XXX`, `XX Hrs`, flujos faltantes) | Pendiente | Calidad ATC / Supervisión | 2026-11-30 | ALTA |

### Sprint 5 — Roles, Persistencia, RAG y Nuevas Academias
| ID | Tarea | Estado | Responsable | Fecha | Prioridad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| S5-01 | Implementación de Roles y Autenticación (Prioridad 1: Asesor, Supervisor, Administrador — `RFC-0019`) | En Desarrollo | Equipo Dev / IA | 2026-12-01 | CRÍTICA |
| S5-02 | Persistencia en Base de Datos (reemplazo progresivo de `lib/mock/` para sesiones, reportes y auditorías) | Pendiente | Equipo Dev / Arquitectura | — | ALTA |
| S5-03 | Pipeline de indexación vectorial (`_metadata/` y `_vectorstore/`) sobre manuales y transcripciones | Pendiente | Equipo Dev / IA | — | MEDIA |
| S5-04 | Construcción de Academias: Fidelizaciones, Reclamos y Atención Tecnológica (`conocimiento/*`) | Pendiente | Producto / Operación | — | MEDIA |
| S5-05 | Suite de pruebas automatizadas (unitarias y E2E) para evaluadores y flujos críticos | Postergado | Equipo Dev / QA | — | MEDIA |

### Fase Técnica Obligatoria (`RFC-0037`) — Preparación Supabase + Vercel *(Bloquea Prioridades 8–12)*
| ID | Tarea | Estado | Responsable | Fecha | Prioridad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | Arquitectura Supabase + Vercel (auditoría, entidades, modelo de datos, estrategia) | Pendiente | Equipo Dev / Arquitectura | 2026-12-04 | ALTA |
| T2 | Migración de Persistencia (Usuarios, Escenarios, Personas IA, Certificaciones, Rutas, Historial, Resultados) | Pendiente | Equipo Dev / Arquitectura | — | ALTA |
| T3 | Supabase Auth (Login, Sesiones, Roles reales, eliminación de `localStorage`) | Pendiente | Equipo Dev / Seguridad | — | ALTA |
| P8-P12 | Prioridades 8–12 (Coaching Contextual, Dashboard Ejecutivo, Conocimiento/RAG, Multicanal, Plan de Carrera) | **Bloqueado (hasta T1–T3)** | Producto / Dev | — | MEDIA |

---

## SECCIÓN 2: CHECKLIST DE IMPLEMENTACIÓN

> **Estados oficiales permitidos:** `Pendiente` | `En Análisis` | `En Desarrollo` | `En Pruebas` | `Implementado` | `Postergado` | `Cancelado`

| Código | Ítem de Implementación | Módulo / Área | Estado |
| :--- | :--- | :--- | :--- |
| CHK-01 | Plataforma Comercial completa (`/llamadas`, `/entrenador`, `/coaching`) | Comercial | Implementado |
| CHK-02 | Panel local `index.html` con detección de servidor y guía de recuperación | Infraestructura Local | Implementado |
| CHK-03 | Estructura corporativa `conocimiento/` para 5 academias | Conocimiento | Implementado |
| CHK-04 | Análisis documental de Protocolo ATC (`V.02`) y Pauta de Calidad ATC (`V01`) | ATC / Calidad | Implementado |
| CHK-05 | Módulo Simulador ATC (`/entrenador-atc`, sesión voz, reportes, coach y evaluador ATC) | ATC | Implementado |
| CHK-06 | Rutas y vistas de llamadas e insights ATC (`/llamadas/atc/[id]`) | ATC | Implementado |
| CHK-07 | Bitácora Maestra de Evolución (`BITACORA_MAESTRA_EVOLUCION.md`) | Gobernanza | Implementado |
| CHK-08 | Validación de audios reales y generación de transcripciones ATC (`RFC-0014A`) | ATC / Conocimiento | En Análisis |
| CHK-09 | Limpieza de duplicados y ordenamiento de `manuales-procesos` (`RFC-0016`) | ATC / Conocimiento | Implementado |
| CHK-10 | Definición oficial de pesos globales $W_1, W_2, W_3$ y nota mínima aprobatoria ATC | ATC / Calidad | Pendiente |
| CHK-11 | Actualización de `conocimiento/INVENTARIO_CONOCIMIENTO.md` con conteos reales | Conocimiento | Pendiente |
| CHK-12 | Prioridad 1: Vista Asesor, Vista Supervisor, Vista Administrador y Control de Roles (`RFC-0019`) | Seguridad / Core | En Desarrollo |
| CHK-13 | Persistencia real en base de datos para sesiones y evaluaciones | Backend / Datos | Pendiente |
| CHK-14 | Motor RAG / embeddings sobre `_vectorstore/` | IA / Conocimiento | Pendiente |
| CHK-15 | Suite de pruebas automatizadas | QA | Postergado |
| CHK-16 | Prioridad 2: Rutas de Aprendizaje, Certificaciones, Modo Entrenamiento y Modo Examen (`RFC-0025`, `RFC-0029`) | Aprendizaje / Core | COMPLETADA |
| CHK-T1 | Fase Técnica `T1`: Arquitectura Supabase, Arquitectura Vercel, Modelo de Datos, Inventario de Persistencia, Plan de Migración | Infraestructura / Datos | Pendiente |
| CHK-T2 | Fase Técnica `T2`: Migración de Escenarios, Personas IA, Certificaciones, Rutas de Aprendizaje e Historial | Backend / Supabase | Pendiente |
| CHK-T3 | Fase Técnica `T3`: Supabase Auth, Roles Reales, Login, Sesiones y Eliminación de `localStorage` | Seguridad / Auth | Pendiente |

---

## SECCIÓN 3: RFC OFICIALES

### RFC-0001 — Inicialización del Repositorio Corporativo de Conocimiento
- **Fecha:** 2026-11-23
- **Objetivo:** Centralizar y estandarizar el conocimiento operativo de WIN para 5 academias (`comercial`, `atc`, `fidelizaciones`, `reclamos`, `at`) sin alterar la operación Comercial vigente.
- **Cambios realizados:** Creación de `conocimiento/`, subcarpetas transversales (`_ingesta/`, `_metadata/`, `_plantillas/`, `_vectorstore/`), subcarpetas por academia, [conocimiento/README.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/conocimiento/README.md) e [INVENTARIO_CONOCIMIENTO.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/conocimiento/INVENTARIO_CONOCIMIENTO.md).
- **Resultado:** Implementado. Estructura documental operativa y aislada de `app/`, `components/` y `lib/`.

### RFC-0002 a RFC-0007 — Registro Histórico Previo
- **Fecha:** Anterior a 2026-11-25
- **Objetivo:** Iteraciones tempranas del proyecto previo al establecimiento de `DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md`.
- **Cambios realizados:** Sin actas individuales conservadas en el repositorio actual (brecha histórica previa a `RFC-0008` y `RFC-0015`).
- **Resultado:** Documentado como referencia histórica de trazabilidad.

### RFC-0008 — Corrección del Acceso Local de Pruebas
- **Fecha:** 2026-11-25
- **Objetivo:** Evitar errores `ERR_CONNECTION_REFUSED` al abrir `index.html` con el servidor Next.js apagado y guiar al usuario no técnico.
- **Cambios realizados:** Rediseño completo de [index.html](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/index.html) con semáforo (`🟡 Verificando`, `🟢 Operativo`, `🔴 Detenido`), timeout de `2500 ms`, sondeo cada `4000 ms`, bloqueo preventivo de enlaces y panel de recuperación PowerShell.
- **Resultado:** Implementado y verificado en navegador con servidor detenido y operativo (`HTTP 200`).

### RFC-0009 — Definición del Punto de Carga de Conocimiento para ATC
- **Fecha:** 2026-11-25
- **Objetivo:** Establecer rutas, formatos, anonimización y convenciones oficiales para cargar material real de ATC sin afectar Comercial.
- **Cambios realizados:** Creación de [GUIA_CARGA_CONOCIMIENTO_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/GUIA_CARGA_CONOCIMIENTO_ATC.md) y validación de `conocimiento/atc/*`.
- **Resultado:** Implementado y validado.

### RFC-0010 — Revisión del Protocolo ATC y Diseño Preliminar del Simulador ATC
- **Fecha:** 2026-11-25
- **Objetivo:** Analizar `PROTOCOLO_ATC_V01.pdf.pdf` (93 páginas, versión interna `V.02`), detectar vacíos y definir el diseño preliminar del Simulador ATC.
- **Cambios realizados:** Creación de [ANALISIS_PROTOCOLO_Y_SIMULADOR_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/ANALISIS_PROTOCOLO_Y_SIMULADOR_ATC.md) con cobertura, vacíos, preguntas priorizadas y propuesta de navegación.
- **Resultado:** Implementado (análisis documental y diseño conceptual).

### RFC-0011 — Creación del Módulo Simulador ATC
- **Fecha:** 2026-11-25
- **Objetivo:** Incorporar la entrada `Simulador ATC` en la aplicación manteniendo intacto el Simulador Comercial.
- **Cambios realizados:** Respaldo previo en `ROLEPLAY-WIN-IA_BACKUP_PRE_ATC_20261125`; actualización de [lib/nav/app-nav.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/nav/app-nav.ts) y creación inicial de [app/entrenador-atc/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/entrenador-atc/page.tsx).
- **Resultado:** Implementado y verificado (`pnpm typecheck` y `pnpm lint` con 0 errores).

### RFC-0012 — Corrección de Experiencia del Simulador ATC
- **Fecha:** 2026-11-25
- **Objetivo:** Separar la capa documental interna de la experiencia del asesor en `/entrenador-atc`.
- **Cambios realizados:** Creación de [lib/domain/atc-trainer.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/atc-trainer.ts) (Niveles 1–5 de hostilidad y tipos de gestión) y refactorización de [app/entrenador-atc/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/entrenador-atc/page.tsx).
- **Resultado:** Implementado y verificado en navegador.

### RFC-0013 — Análisis de Pauta de Calidad ATC y Modelo de Evaluación
- **Fecha:** 2026-11-25
- **Objetivo:** Reconstruir el modelo de evaluación ATC a partir de `conocimiento/atc/calidad/PAUTA_CALIDAD_ATC_V01.xlsx`.
- **Cambios realizados:** Creación de [ANALISIS_PAUTA_CALIDAD_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/ANALISIS_PAUTA_CALIDAD_ATC.md) con bloques, pesos internos, matriz de Malas Prácticas (`MP`) y brechas detectadas.
- **Resultado:** Implementado (análisis documental y modelo conceptual).

### RFC-0014A (incluye RFC-0014A.0 y RFC-0014A.1) — Validación de Acceso y Transcripción de Llamadas ATC
- **Fecha:** 2026-11-30
- **Objetivo:** Inventariar, validar accesibilidad técnica y transcribir cronológicamente (`ASESOR:` / `CLIENTE:`) las llamadas reales cargadas en `conocimiento/atc/llamadas/` hacia `conocimiento/atc/transcripciones/` sin realizar evaluaciones ni coaching.
- **Cambios realizados:** Carga física confirmada de 21 archivos `.wav` (`LLAMADA_ATC_001.wav` a `LLAMADA_ATC_021.wav`) en `conocimiento/atc/llamadas/`. Ejecución dividida por pasos (`RFC-0014A.0`, `RFC-0014A.1`) debido a fallos previos de ejecución simultánea y reinicios de servidor.
- **Resultado:** En Análisis / Pendiente de completar validación individual y transcripciones en `conocimiento/atc/transcripciones/`.

### RFC-0015 — Bitácora Maestra de Evolución ROLEPLAY WIN IA
- **Fecha:** 2026-11-30
- **Objetivo:** Crear y mantener un único documento maestro para gobernanza, Roadmap, Checklist, RFCs, Cambios Espontáneos, Riesgos, Deuda Técnica e Historial de Versiones.
- **Cambios realizados:** Creación de [BITACORA_MAESTRA_EVOLUCION.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/BITACORA_MAESTRA_EVOLUCION.md) consolidando el historial de `DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md`, las rutas ATC implementadas detectadas en el código y las reglas de actualización obligatoria.
- **Resultado:** Implementado.

### RFC-0016 — Organización de Manuales y Procesos ATC
- **Fecha:** 2026-11-30
- **Objetivo:** Identificar manuales en `conocimiento/atc/manuales-procesos/`, eliminar duplicados conservando la versión más completa, organizar por carpetas de proceso y generar `INDICE_PROCESOS_ATC.md`.
- **Cambios realizados:** Inventariados 48 archivos iniciales (39 `.docx`, 8 `.md`, `README.md`). Eliminados 13 `.docx` duplicados (11 exactos por SHA-256 en raíz y 2 funcionales menos completos: `Manual Operativo - Consultas de Facturacion VOZ.docx` y `Manual PR.ATCVOZ.015 - Soporte Tecnico SVA DGO Voz.docx`). Creadas 5 nuevas carpetas (`actualizacion-datos/`, `desuscripcion-sva/`, `recupero-equipos/`, `servicios-solicitados/`, `visitas-tecnicas-instalacion/`) y reubicados los 20 `.docx` sueltos en sus procesos correspondientes (`26` `.docx` vigentes + `8` `.md` intactos). Generado [INDICE_PROCESOS_ATC.md](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/conocimiento/atc/manuales-procesos/INDICE_PROCESOS_ATC.md).
- **Resultado:** Implementado y verificado sin modificar el contenido de los manuales ni código de la aplicación.

### RFC-0019 — Inicio de Implementación - Prioridad 1 (Vistas por Perfil y Roles)
- **Fecha:** 2026-12-01
- **Objetivo:** Construir la primera capa corporativa de ATENEA basada en separación de perfiles (`Administrador`, `Supervisor`, `Asesor`), control de acceso de menús y selector temporal de pruebas.
- **Estado de Prioridad 1 (`ATENEA_WIN_IA_Roadmap_y_Checklist`):** `EN DESARROLLO`.
- **Cambios realizados:**
  - Modelo de roles y matriz de permisos extensible en `lib/auth/roles.ts`.
  - Contexto de rol (`components/auth/role-context.tsx`), guarda de acceso (`components/auth/role-guard.tsx`) y selector temporal en `TopBar` (`components/auth/role-switcher.tsx`).
  - Control de visibilidad de menús por rol en `lib/nav/app-nav.ts` y `components/shell/app-sidebar.tsx`.
  - Vistas diferenciadas en `Inicio`/`Dashboard` (`components/home/role-home.tsx`) y rutas dedicadas para Asesor (`/mis-practicas`, `/mis-reportes`, `/mis-certificaciones`), Supervisor (`/supervisor/equipo`, `/supervisor/asignaciones`, `/supervisor/ranking`, `/certificaciones`) y Administrador (`/admin/protocolos`, `/admin/rubricas`, `/admin/escenarios`, `/admin/personas-ia`, `/admin/conocimiento`, `/admin/usuarios`, `/admin/configuraciones`, `/admin/integraciones`).
- **Resultado:** En Desarrollo (capa base de perfiles, menús y vistas operativas implementada sin alterar evaluadores, simuladores ni base documental).

### RFC-0020 — Menú Lateral Colapsable desde Logo WIN
- **Fecha:** 2026-12-01
- **Objetivo:** Convertir el logo de WIN en la esquina superior izquierda del menú lateral en un botón funcional que permita expandir y contraer el menú (`Expandido <-> Contraído`) sin recargar la aplicación, manteniendo la navegación operativa en los perfiles Asesor, Supervisor y Administrador.
- **Archivos modificados:**
  - [components/shell/app-sidebar.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/shell/app-sidebar.tsx)
  - [components/shell/app-sidebar.module.css](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/shell/app-sidebar.module.css)
  - [app/shell.module.css](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/shell.module.css)
- **Resultado:** Implementado y validado sin modificar roles, permisos, rutas de navegación, simuladores, coaching ni evaluadores.
- **Estado de implementación:** `Implementado` (mejora de usabilidad sobre `Prioridad 1` en `ATENEA_WIN_IA_Roadmap_y_Checklist`).

### RFC-0021 — Sincronización Automática de Fecha y Hora del Sistema
- **Fecha:** 2026-12-01
- **Causa detectada:** La constante fija `DEMO_TODAY_LABEL = "Lunes 19 de octubre de 2026"` en `lib/format.ts` era renderizada estáticamente en `components/shell/top-bar.tsx`, ignorando el reloj real del sistema operativo, mientras `components/shell/current-date.tsx` importaba `formatSpanishDate` sin estar implementada.
- **Archivos modificados:**
  - [lib/format.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/format.ts)
  - [components/shell/current-date.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/shell/current-date.tsx)
  - [components/shell/top-bar.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/shell/top-bar.tsx)
- **Solución implementada:** Eliminación de `DEMO_TODAY_LABEL`, implementación de `formatSpanishDate` y `formatLocalTime` en `lib/format.ts`, y conexión de `<CurrentDate />` en `TopBar` leyendo `new Date()` del sistema en tiempo real con actualización automática cada 15 segundos.
- **Resultado de validación:** `Implementado` y validado (`eslint` con 0 errores, ausencia de fechas hardcodeadas en `app/`, `components/` y `lib/`, servidor reiniciado en `http://localhost:3000` con `HTTP 200`).

### RFC-0022 — Implementación de Selección de Escenarios de Simulación
- **Fecha:** 2026-12-01
- **Objetivo:** Implementar una experiencia visual de selección de escenarios para el perfil Asesor (`Selecciona tu escenario de simulación`) en tarjetas con dificultad (`● ○ ○` / `● ● ○` / `● ● ●`), descripción, objetivo y botón `Iniciar simulación`, aplicada a Comercial y ATC sobre una base reutilizable para futuras academias (`Fidelizaciones`, `Reclamos`, `Atención Tecnológica`).
- **Archivos modificados / creados:**
  - [components/trainer/scenario-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/scenario-selector.tsx) (nuevo componente reutilizable)
  - [components/trainer/academy-role-shell.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/academy-role-shell.tsx) (separación de vista Asesor vs. Supervisor/Administrador)
  - [lib/domain/simulation-scenarios.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/simulation-scenarios.ts) (adaptadores de escenarios Comercial y ATC)
  - [app/entrenador/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/entrenador/page.tsx)
  - [app/entrenador-atc/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/entrenador-atc/page.tsx)
  - [app/mis-practicas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mis-practicas/page.tsx)
- **Resultado de pruebas:** `Implementado` y validado (`eslint` con 0 errores, rutas `/entrenador`, `/entrenador-atc` y `/mis-practicas` respondiendo `HTTP 200` sin afectar evaluadores, coaching, roles ni menú lateral).
- **Estado de implementación:** `Implementado` (registrado en `BITACORA_MAESTRA_EVOLUCION.md` y vinculado a `ATENEA_WIN_IA_Roadmap_y_Checklist`).

### RFC-0025 — Implementación Prioridad 2 (Rutas de Aprendizaje, Certificaciones, Modo Entrenamiento y Modo Examen)
- **Fecha:** 2026-12-01
- **Estado de Prioridad 2 (`ATENEA_WIN_IA_Roadmap_y_Checklist`):** `EN DESARROLLO` (`50%` de avance).
- **Componentes creados:**
  - [lib/domain/learning-paths.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/learning-paths.ts)
  - [lib/mock/learning-paths.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/mock/learning-paths.ts)
  - [components/trainer/practice-mode-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/practice-mode-selector.tsx)
  - [app/mi-ruta/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mi-ruta/page.tsx)
  - [app/supervisor/rutas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/supervisor/rutas/page.tsx)
  - [app/admin/rutas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/rutas/page.tsx)
  - [app/admin/certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/certificaciones/page.tsx)
- **Componentes modificados:**
  - [lib/auth/roles.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/auth/roles.ts)
  - [lib/nav/app-nav.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/nav/app-nav.ts)
  - [app/mis-certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mis-certificaciones/page.tsx)
  - [app/certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/certificaciones/page.tsx)
  - [components/trainer/scenario-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/scenario-selector.tsx)
  - [components/trainer/voice-session.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/voice-session.tsx)
  - [components/trainer/atc-voice-session.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/atc-voice-session.tsx)
  - [components/home/role-home.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/home/role-home.tsx)
- **Validaciones realizadas:** `tsc --noEmit` (`0` errores), `eslint .` (`0` errores), `next build` exitoso y rutas operativas en `http://localhost:3000` (`HTTP 200`).

### RFC-0023 — Corrección de Exportación `ATC_OUTCOME_LABELS` y Compilación ATC
- **Fecha:** 2026-12-01
- **Causa raíz:** En `lib/domain/atc-trainer.ts` faltaban las exportaciones `AtcOutcome`, `ATC_OUTCOME_LABELS`, `AtcScenario`, `AtcScenarioHiddenInfo` y `AtcPracticeSession` consumidas por `components/trainer/atc-voice-report.tsx`, `components/calls/atc-calls-table.tsx`, `lib/mock/atc-trainer.ts`, `lib/mock/atc-calls.ts`, `lib/evaluator/atc-*`, `lib/voice/atc-*`, `lib/coach/atc-server.ts` y `scripts/setup-atc-voice-agents.ts`. Adicionalmente, en `lib/voice/evaluation-fields.ts` faltaban `ATC_OUTCOME_VALUES`, `ATC_AGENT_TAG` y `atcAgentName`.
- **Archivos modificados:**
  - [lib/domain/atc-trainer.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/atc-trainer.ts)
  - [lib/voice/evaluation-fields.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/voice/evaluation-fields.ts)
- **Corrección aplicada:** Reconstrucción completa de los tipos y constantes ATC faltantes en ambos módulos sin eliminar funcionalidades existentes.
- **Proceso en puerto 3000:** `node.exe` (`PID 33068`, `C:\Program Files\nodejs\node.exe`), correspondiente al servidor local Next.js de la sesión de pruebas.
- **Resultado de validación:** `typecheck` (`tsc --noEmit`) con `0` errores, `lint` (`eslint .`) con `0` errores, `next build` exitoso (`78/78` páginas generadas) y acceso confirmado a `http://localhost:3000` (`HTTP 200`).
- **Estado de implementación:** `Implementado` (registrado en `BITACORA_MAESTRA_EVOLUCION.md` y vinculado a `ATENEA_WIN_IA_Roadmap_y_Checklist`).

### RFC-0025 — Implementación Prioridad 2 (Rutas de Aprendizaje, Certificaciones, Modo Entrenamiento y Modo Examen)
- **Fecha:** 2026-12-01
- **Estado de Prioridad 2 (`ATENEA_WIN_IA_Roadmap_y_Checklist`):** `EN DESARROLLO` (`50%` de avance).
- **Componentes creados:**
  - [lib/domain/learning-paths.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/learning-paths.ts)
  - [lib/mock/learning-paths.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/mock/learning-paths.ts)
  - [components/trainer/practice-mode-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/practice-mode-selector.tsx)
  - [app/mi-ruta/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mi-ruta/page.tsx)
  - [app/supervisor/rutas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/supervisor/rutas/page.tsx)
  - [app/admin/rutas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/rutas/page.tsx)
  - [app/admin/certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/certificaciones/page.tsx)
- **Componentes modificados:**
  - [lib/auth/roles.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/auth/roles.ts)
  - [lib/nav/app-nav.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/nav/app-nav.ts)
  - [app/mis-certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mis-certificaciones/page.tsx)
  - [app/certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/certificaciones/page.tsx)
  - [components/trainer/scenario-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/scenario-selector.tsx)
  - [components/trainer/voice-session.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/voice-session.tsx)
  - [components/trainer/atc-voice-session.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/atc-voice-session.tsx)
  - [components/home/role-home.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/home/role-home.tsx)
- **Validaciones realizadas:** `tsc --noEmit` (`0` errores), `eslint .` (`0` errores), `next build` exitoso y rutas operativas en `http://localhost:3000` (`HTTP 200`).

### RFC-0024 — Implementación de Identidad Visual Corporativa ATENEA
- **Fecha:** 2026-12-01
- **Colores aplicados:**
  - Primario (Pantone P 179-15 C): `#FF5A0A` — Botones principales, CTA, menú activo, hover e indicadores.
  - Secundario (Pantone 7549 C): `#FFC200` — Niveles de dificultad (`● ○ ○`, `● ● ○`, `● ● ●`), alertas suaves y progreso.
  - Neutro Claro (Pantone 7506 C 50%): `#FFFFFF` — Fondo principal, tarjetas y paneles (eliminando tonos beige previos).
  - Corporativo Oscuro (Pantone Black 6 C): `#0F0908` — Menú lateral, títulos, íconos y texto principal.
- **Componentes modificados:**
  - [app/globals.css](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/globals.css)
  - [components/shell/app-sidebar.module.css](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/shell/app-sidebar.module.css)
  - [components/trainer/scenario-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/scenario-selector.tsx)
  - [components/auth/role-switcher.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/auth/role-switcher.tsx)
- **Resultado de pruebas:** `Implementado` y validado (`tsc --noEmit` con `0` errores, `eslint` con `0` errores, `next build` exitoso y rutas operativas en `http://localhost:3000` con `HTTP 200`).
- **Estado de implementación:** `Implementado` (registrado en `BITACORA_MAESTRA_EVOLUCION.md` y vinculado a `ATENEA_WIN_IA_Roadmap_y_Checklist`).

### RFC-0025 — Implementación Prioridad 2 (Rutas de Aprendizaje, Certificaciones, Modo Entrenamiento y Modo Examen)
- **Fecha:** 2026-12-01
- **Estado de Prioridad 2 (`ATENEA_WIN_IA_Roadmap_y_Checklist`):** `EN DESARROLLO` (`50%` de avance).
- **Componentes creados:**
  - [lib/domain/learning-paths.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/learning-paths.ts)
  - [lib/mock/learning-paths.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/mock/learning-paths.ts)
  - [components/trainer/practice-mode-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/practice-mode-selector.tsx)
  - [app/mi-ruta/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mi-ruta/page.tsx)
  - [app/supervisor/rutas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/supervisor/rutas/page.tsx)
  - [app/admin/rutas/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/rutas/page.tsx)
  - [app/admin/certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/certificaciones/page.tsx)
- **Componentes modificados:**
  - [lib/auth/roles.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/auth/roles.ts)
  - [lib/nav/app-nav.ts](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/nav/app-nav.ts)
  - [app/mis-certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/mis-certificaciones/page.tsx)
  - [app/certificaciones/page.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/certificaciones/page.tsx)
  - [components/trainer/scenario-selector.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/scenario-selector.tsx)
  - [components/trainer/voice-session.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/voice-session.tsx)
  - [components/trainer/atc-voice-session.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/trainer/atc-voice-session.tsx)
  - [components/home/role-home.tsx](file:///C:/Users/jhonn/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/home/role-home.tsx)
- **Validaciones realizadas:** `tsc --noEmit` (`0` errores), `eslint .` (`0` errores), `next build` exitoso y rutas operativas en `http://localhost:3000` (`HTTP 200`).

---

## SECCIÓN 4: CAMBIOS ESPONTÁNEOS

### RFC-ESP-001 — Reubicación del Proyecto en Carpeta `ATENEA`
- **Fecha:** 2026-11-30
- **Motivo:** Reorganización del servidor local del equipo moviendo la raíz activa de `ROLEPLAY WIN IA/` hacia `ATENEA/`.
- **Solicitante:** Usuario / Administración local.
- **Impacto:** Cambio de ruta física a `C:\Users\jhonn\OneDrive - winet\2. SERVIDOR LOCAL\ATENEA\roleplay-win-ia-main`. Requiere actualizar enlaces absolutos históricos heredados en documentos previos y scripts locales (`index.html`).
- **Estado:** Implementado.

### RFC-ESP-002 — Implementación Completa de Flujos ATC (Voz, Evaluador, Coach y Llamadas)
- **Fecha:** 2026-11-27 (detectado en auditoría de archivos del 2026-11-30)
- **Motivo:** Evolución acelerada del módulo ATC desde pantalla informativa (`RFC-0012`) hacia simulador funcional end-to-end sin registro previo en `DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md`.
- **Solicitante:** Desarrollo / Producto.
- **Impacto:** Creación de rutas y módulos productivos: `app/entrenador-atc/sesion/[scenarioId]/page.tsx`, `app/entrenador-atc/reportes/[sessionId]/page.tsx`, `app/llamadas/atc/[id]/page.tsx`, `app/api/coach/atc/route.ts`, `app/api/evaluate/atc/route.ts`, `lib/domain/atc-rubric.ts`, `lib/evaluator/atc-*`, `lib/coach/atc-*`, `lib/mock/atc-*`, `lib/voice/atc-*` y `components/trainer/atc-*`.
- **Estado:** Implementado (regularizado en esta Bitácora).

---

## SECCIÓN 5: CONTROL DE RIESGOS

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
| :--- | :--- | :--- | :--- | :--- |
| R-01 | **Falta de pesos globales ($W_1, W_2, W_3$) y escala exacta en `PAUTA_CALIDAD_ATC_V01.xlsx`** generando discrepancias entre el Evaluador IA ATC y Auditoría de Calidad | Alta | Crítico | Validar formalmente con Calidad ATC los pesos por bloque, escala por atributo y nota mínima aprobatoria antes de certificar resultados (`S4-04`). |
| R-02 | **Placeholders sin definir y flujos incompletos en `PROTOCOLO_ATC_V01.pdf.pdf`** (ej. `S/ XXX`, `XX Hrs`, Portabilidad, Cambio de plan) | Alta | Alto | Completar manuales de procesos (`RFC-0016`) y validar datos operativos reales con Supervisión ATC (`S4-05`). |
| R-03 | **Inconsistencia entre Pauta de Calidad y Protocolo** (Calidad exige `Cross - Autogestión` y rebates no detallados en Protocolo base) | Media | Alto | Integrar el manual `MANUAL CROSS SELLING` dentro de la base oficial de escenarios y coach ATC. |
| R-04 | **Cuota limitada de ElevenLabs** (~15 min/mes en plan gratuito y máx. 4 llamadas concurrentes) durante pruebas de entrenamiento | Media | Alto | Mantener límite de 5 minutos por llamada, usar modo producción (`pnpm build && pnpm start`) y planificar escalamiento de cuenta antes de piloto masivo. |
| R-05 | **Duplicados y archivos sin indexar en `conocimiento/atc/manuales-procesos/`** afectando futuras ingestas o RAG | Alta | Medio | Ejecutar `RFC-0016` conservando únicamente la versión más completa y documentando en `INDICE_PROCESOS_ATC.md`. |
| R-06 | **Pérdida de trazabilidad por cambios rápidos no documentados** (como ocurrió tras `RFC-0013`) | Media | Alto | Aplicar estrictamente la Regla Obligatoria de actualización inmediata de `BITACORA_MAESTRA_EVOLUCION.md`. |

---

## SECCIÓN 6: DEUDA TÉCNICA

| ID | Componente | Descripción | Prioridad | Riesgo de no atenderlo |
| :--- | :--- | :--- | :--- | :--- |
| DT-01 | `lib/mock/*` y ausencia de BD | Todos los datos de llamadas, asesores, sesiones y reportes son estáticos en memoria/mock sin persistencia ni autenticación. | ALTA | Imposible desplegar en producción multiusuario con historial real de desempeño por asesor. |
| DT-02 | `conocimiento/atc/manuales-procesos/` | Duplicados `.docx` ya depurados (`RFC-0016`), pero faltan versiones `.md` para 18 manuales nuevos y regenerar `.md` de `PR.ATCVOZ.015` y `022`. | MEDIA | El evaluador IA (`lib/evaluator/atc-manuals.ts`) no leerá aún los manuales sin archivo `.md`. |
| DT-03 | `conocimiento/atc/protocolos/PROTOCOLO_ATC_V01.pdf.pdf` | Archivo con doble extensión `.pdf.pdf` y fecha interna desactualizada (`2024` en lámina pág. 9). | MEDIA | Errores en scripts automáticos de lectura por extensión y desactualización normativa. |
| DT-04 | `conocimiento/INVENTARIO_CONOCIMIENTO.md` | Reporta `0` archivos en ATC aunque ya existen 1 protocolo, 1 pauta, 21 audios `.wav` y 41 elementos en manuales. | MEDIA | Pérdida de visibilidad del inventario real de conocimiento cargado. |
| DT-05 | `DOCUMENTO_MAESTRO_CONTROL_CAMBIOS.md` y enlaces en `index.html` | Contienen referencias absolutas a la ruta antigua `ROLEPLAY WIN IA/` en lugar de `ATENEA/`. | MEDIA | Rutas rotas en guías de recuperación local para usuarios no técnicos. |
| DT-06 | Cobertura de pruebas (`package.json`) | No existe runner de tests unitarios/integración (`README.md` confirma ausencia de test runner; solo `typecheck`, `lint`, `build`). | MEDIA | Regresiones silenciosas en rúbricas, parseo de transcripciones y esquemas JSON del evaluador. |

---

## SECCIÓN 7: HISTORIAL DE VERSIONES

| Versión | Nombre / Hito | Fecha | Descripción |
| :--- | :--- | :--- | :--- |
| **v1.0** | **Implementación Comercial** | 2026-11-23 | Extracción standalone de ROLEPLAY WIN IA, simulador de voz comercial, análisis de llamadas, insights, coaching en vivo y vista de supervisor sobre datos mock. |
| **v1.1** | **Creación Simulador ATC** | 2026-11-25 – 2026-11-27 | Creación del repositorio `conocimiento/`, análisis de protocolo y pauta ATC, incorporación del módulo `/entrenador-atc`, sesiones de voz ATC, coach ATC, evaluador ATC y llamadas ATC. |
| **v1.1.1** | **Gobernanza y Bitácora Maestra (`RFC-0015`)** | 2026-11-30 | Consolidación de trazabilidad en `BITACORA_MAESTRA_EVOLUCION.md`, regularización de cambios espontáneos (`RFC-ESP-001`, `RFC-ESP-002`) y registro de `RFC-0014A` y `RFC-0016`. |
| **v1.2** | **Implementación de Roles — Prioridad 1 (`RFC-0019`)** *(En Desarrollo)* | 2026-12-01 | Separación de Vista Asesor, Vista Supervisor y Vista Administrador, sistema base de roles, matriz de permisos, control de menús y selector temporal de perfil. |
| **v1.2.1** | **Recuperación de Arranque tras Prioridad 2 (`RFC-0026`)** | 2026-12-02 | Restablecimiento de compilación y arranque tras error `ENOENT .next/server/pages-manifest.json`. |
| **v1.2.2** | **Corrección de Permisos ElevenLabs para Simulador ATC (`RFC-0027`)** | 2026-12-02 | Renovación de `ELEVENLABS_API_KEY` con permisos `convai_read` y `convai_write`, restableciendo tokens WebRTC para Comercial y ATC. |
| **v1.2.3** | **Cierre de Prioridad 2 (`RFC-0029`)** | 2026-12-03 | Creación de agente ATC `soporte-tecnico`, degradación controlada de Coaching IA sin errores `503` y documentación de API Keys IA. Estado: `COMPLETADA`. |
| **v1.2.4** | **Validación Previa a Prioridad 3 (`RFC-0030`)** | 2026-12-03 | Auditoría funcional UX/UI de Vistas Asesor, Supervisor y Administrador, clasificación de hallazgos y confirmación de preparación para Prioridad 3. |
| **v1.3.0-alpha** | **Inicio de Prioridad 3A — Administrador de Escenarios (`RFC-0031`)** | 2026-12-03 | Módulo CRUD + versionado + activación/desactivación de escenarios para 5 academias con persistencia JSON estructurada (`/admin/escenarios`, `/api/admin/scenarios`). |
| **v1.3.0-beta** | **Inicio de Prioridad 3B — Personas IA Dinámicas (`RFC-0032`)** *(En Desarrollo)* | 2026-12-03 | Entidad `AiPersona` con escala de hostilidad 1–7, 12 perfiles base (6 Comercial + 6 ATC), CRUD + versionado en `/admin/personas-ia`, relación Escenario ↔ Persona IA y proyección segura para Vista Asesor. |
| **v1.3.0-rc1** | **Prioridad 3C — Constructor de Escenarios (`RFC-0033`, `RFC-0035`)** | 2026-12-04 | Constructor visual parametrizado en `/admin/escenarios` con dificultad hasta `Experto`, hostilidad `1..7` + comportamiento dinámico, protocolos y rúbricas `1..N`, Personas IA `1..N`, validador y vista previa. Estado: `COMPLETADA`. |
| **v1.3.1** | **Recuperación de Dependencias (`RFC-0034`)** | 2026-12-04 | Restauración de `node_modules` (`node_modules\next\dist\bin\next` faltante por deshidratación de OneDrive) mediante `pnpm install`, `pnpm build` y `pnpm start`. |
| **v1.3.2** | **Arquitectura Objetivo Supabase + Vercel (`RFC-0036`)** | 2026-12-04 | Auditoría de persistencia (`lib/mock/*`, `data/*.json`), inventario de entidades, modelo relacional PostgreSQL, diseño de Supabase Auth + RLS, compatibilidad Vercel y plan de migración en 7 fases (`ARQUITECTURA_SUPABASE_VERCEL.md`). |
| **v1.3.3** | **Reordenamiento Estratégico del Roadmap (`RFC-0037`)** | 2026-12-04 | Inserción de la Fase Técnica obligatoria (`T1`, `T2`, `T3`) previa a Prioridades 8–12 y actualización de `ATENEA_WIN_IA_Roadmap_y_Checklist.md`. |
| **v1.3.4** | **Preparación para Despliegue Supabase + Vercel (`RFC-0038`)** | 2026-12-07 | Auditoría final de preparación (`localStorage`, `process.env`, `node:fs`, `package.json`), guía `IMPLEMENTACION_SUPABASE_VERCEL.md` y confirmación de inicio de migración. |
| **v1.3.5** | **Hardening Previo a Supabase y Vercel (`RFC-0039`)** | 2026-12-07 | Repositorios `ScenarioRepository`/`PersonaRepository`, guards `requireRole`/`requireAdmin`/`requireSupervisor` y `engines.node >= 22`. Dictamen: `ATENEA CLOUD READY`. |
| **v1.3.6** | **Corrección de ElevenLabs en Producción (`RFC-0049`)** | 2026-12-11 | Auditoría de variables (`.env.local` vs Vercel), verificación de `process.env.ELEVENLABS_API_KEY` en `lib/voice/server.ts` y `app/api/voice/*`, y reasignación del alias de producción `atenas-roleplay-ia.vercel.app` al despliegue actualizado con las claves vigentes. |
| **v1.3.7** | **Restauración y Modernización del Acceso Corporativo (`RFC-0050`)** | 2026-12-11 | Nueva pantalla oficial `/login` con `atenea_logo_casco_v2` y `Logo_WIN`, autenticación Supabase Auth, recuperación de contraseña, flujo `/primer-ingreso` contra `public.users`, eliminación definitiva de `RoleSwitcher` y redirección automática por rol. |
| **v1.3.8** | **Usuarios Corporativos y Trazabilidad en Supabase (`RFC-0051`)** | 2026-12-11 | Verificación de 40 cuentas `capa01`–`capa40` en Supabase Auth y `public.users`, soporte `DNI`/`PTP`/`CE` y selección de academia en primer ingreso, tabla `user_academy_history` + trigger auditor, aislamiento estricto en `/api/sessions` y panel `/admin/usuarios`. |

---

## SECCIÓN 8: RFC-0026 — RECUPERACIÓN DE ARRANQUE TRAS PRIORIDAD 2

- **Fecha:** 2026-12-02
- **Estado:** Resuelto
- **Causa raíz:**
  1. Presencia de una copia huérfana de conflicto de sincronización de OneDrive (`components/shell/app-sidebar-jleoni.tsx`, generada el 2026-11-27) cuyo objeto `NAV_ICONS` solo definía 5 claves de `NavIconKey`, mientras que la expansión de `lib/nav/app-nav.ts` (Prioridad 1/2: rutas de aprendizaje, certificaciones, etc.) amplió `NavIconKey` a 19 claves.
  2. Como `tsconfig.json` incluye `**/*.tsx`, `tsc --noEmit` y `next build` fallaban con `TS2740` en `components/shell/app-sidebar-jleoni.tsx`, abortando la generación completa de `.next` y dejando un directorio `.next` parcial/corrupto sin `.next/server/pages-manifest.json`, lo que provocaba el fallo `ENOENT` en `pnpm start`.
- **Acciones realizadas:**
  1. Se conservó íntegra toda la implementación de Prioridad 2 (Rutas de Aprendizaje, Certificaciones, Modo Entrenamiento y Modo Examen).
  2. Se eliminó el directorio `.next` corrupto y el archivo huérfano de conflicto `components/shell/app-sidebar-jleoni.tsx` (sin referencias en `app/`, `components/` ni `lib/`).
  3. Se regeneró la compilación completa con `pnpm build`.
- **Validaciones:**
  - `pnpm lint`:exit code 0 (sin errores).
  - `pnpm typecheck`: exit code 0 (sin errores).
  - `pnpm build`: compilación exitosa (`82/82` páginas estáticas generadas; `.next/server/pages-manifest.json` presente).
  - `pnpm start` + verificación HTTP en `http://localhost:3000`:
    - `/` -> `200`
    - `/entrenador` -> `200`
    - `/entrenador-atc` -> `200`
    - `/certificaciones` -> `200`
    - `/mi-ruta` -> `200`
    - `/mis-certificaciones` -> `200`
    - `/supervisor/rutas` -> `200`
    - `/admin/rutas` -> `200`
    - `/admin/certificaciones` -> `200`
    - `/comercial` -> `404` (ruta inexistente en `app/`; el módulo Comercial corresponde a `/entrenador`)
    - `/rutas-aprendizaje` -> `404` (ruta inexistente en `app/`; las rutas de aprendizaje corresponden a `/mi-ruta`, `/supervisor/rutas` y `/admin/rutas`)
- **Resultado final:** Compilación (`pnpm build`) y arranque (`pnpm start`) restablecidos en `http://localhost:3000` conservando todas las funcionalidades de Prioridad 2.

---

## SECCIÓN 9: RFC-0027 — CORRECCIÓN DE PERMISOS ELEVENLABS PARA SIMULADOR ATC

- **Fecha:** 2026-12-02
- **Estado:** Resuelto
- **Diagnóstico (causa raíz):**
  1. La clave `ELEVENLABS_API_KEY` previa en `.env.local` devolvía `HTTP 401: Invalid API key` (`status: "invalid_api_key"`), que `lib/voice/server.ts` mapeaba a `"La clave de ElevenLabs no tiene permisos para este agente."`.
  2. La primera clave de reemplazo (`pro`, `active`) carecía de los scopes `convai_read` y `convai_write` (`HTTP 401: missing_permissions`).
  3. Una vez habilitados `convai_read` y `convai_write` en la cuenta Pro, se confirmó compatibilidad **100% Compatible**: los 14 agentes registrados en `lib/voice/agents.generated.json` (5 Comercial) y `lib/voice/atc-agents.generated.json` (9 ATC, incluido `facturacion`) pertenecen al mismo workspace de ElevenLabs, sin requerir reconstrucción.
- **Corrección aplicada:**
  1. Actualización de `ELEVENLABS_API_KEY` en `.env.local` con una clave activa (`pro`) y permisos completos de Conversational AI (`convai_read` + `convai_write`).
  2. Se mantuvieron intactos escenarios, rúbricas, evaluadores, coaching y diseño visual.
- **Validaciones:**
  - `user.get()`: `subscription: pro`, `status: active`.
  - `agents.list()`: `14` agentes listados en el workspace (5 Comercial + 9 ATC).
  - `getWebrtcToken` directo en ElevenLabs: `5/5` Comercial OK (`token len=1039`), `9/9` ATC OK (`token len=1039`, incluyendo `facturacion` `agent_0701m8f9k5zqfy4bn8yyrzvdp0ev`).
  - `GET /api/voice/token` sobre `pnpm start` (`http://localhost:3000`):
    - Comercial (`?personaId=per-precio`) → `200 OK` (`convId=conv_0201m8wghyf1f41bthghassvjgne`, `tokenLen=1039`).
    - ATC Facturación (`?scenarioId=facturacion`) → `200 OK` (`convId=conv_7601m8wghz1yfs6rxc35n3qmrs7z`, `tokenLen=1039`).
- **Resultado final:** Subsistema de voz Comercial y ATC (incluido Facturación) operativo para emisión de tokens WebRTC e inicio de llamadas en `http://localhost:3000`.

---

## SECCIÓN 10: RFC-0029 — CIERRE DE PRIORIDAD 2

- **Fecha:** 2026-12-03
- **Estado de Prioridad 2:** **COMPLETADA**
- **Correcciones aplicadas:**
  1. **Agente ATC `soporte-tecnico`:** Se actualizó `scripts/setup-atc-voice-agents.ts` para omitir voces con moderación en vivo (`voice_live_moderated_not_allowed`) y se ejecutó `pnpm voice:setup:atc`, creando `gw-g4-atc-soporte-tecnico` (`agent_4501m8y9yrs4fac8nw52hvbwy8wc`, voz `ChrisXG - Peruvian (es-PE)`, `K4Q6RaeeKiVh8QMF7EGz`) en `lib/voice/atc-agents.generated.json`. Con ello, los **10/10** escenarios ATC tienen agente activo.
  2. **Degradación controlada de Coaching IA:** Se actualizaron `app/api/coach/route.ts`, `app/api/coach/atc/route.ts`, `lib/coach/client.ts`, `components/trainer/coach-panel.tsx` y `components/trainer/atc-voice-session.tsx` para devolver `HTTP 200` con `{ configured: false, reason: "coach_unavailable", message: "Coaching IA aún no configurado" }` cuando falta `OPENAI_API_KEY`, eliminando errores `503` y mostrando el aviso controlado en UI.
  3. **Documentación de API Keys (`OPENAI_API_KEY` y `OPENROUTER_API_KEY`):** Ambas están vacías en `.env.local`. Para habilitar Coaching en vivo se requiere `OPENAI_API_KEY` (https://platform.openai.com/api-keys) —recomendada como primera clave para coaching en tiempo real— y para evaluación IA / frase sugerida se requiere `OPENROUTER_API_KEY` (https://openrouter.ai/keys).
- **Validaciones:**
  - `pnpm typecheck`: código `0`.
  - `pnpm lint`: código `0`.
  - `pnpm build`: compilación exitosa (`82/82` páginas estáticas).
  - `GET /api/voice/token?scenarioId=<id>` sobre `pnpm start`: **`10/10` escenarios ATC en `200 OK`** (`facturacion`, `consulta-saldo`, `cambio-plan`, `informacion-general`, `validacion-identidad`, `queja-reclamo`, `suspension-temporal`, `traslado`, `baja`, `soporte-tecnico`).
  - `POST /api/coach/atc`: `200 OK` (`{"configured":false,"reason":"coach_unavailable","message":"Coaching IA aún no configurado"}`, sin error `503`).

---

## SECCIÓN 11: RFC-0030 — VALIDACIÓN PREVIA A PRIORIDAD 3

- **Fecha:** 2026-12-03
- **Estado:** Completada (solo auditoría, sin cambios de código)
- **Alcance auditado:** Vista Asesor (`/`, `/mi-ruta`, `/mis-certificaciones`, `/entrenador`, `/entrenador-atc`), Vista Supervisor (`/supervisor/rutas`, `/certificaciones`), Vista Administrador (`/admin/rutas`, `/admin/certificaciones`, `/admin/escenarios`, `/admin/integraciones`), navegación, roles y modo entrenamiento/examen.
- **Hallazgos clasificados:**
  - **Corrección rápida:**
    1. En `app/admin/integraciones/page.tsx`, `OpenAI Coach en Vivo` y `OpenRouter / LLM Evaluador` muestran estado fijo `"Configurado"` aunque las claves en `.env.local` estén vacías.
    2. Limpieza de copias huérfanas de conflicto OneDrive `*-jleoni*` restantes en `app/` y `lib/`.
  - **Mejora recomendada:**
    1. En `app/certificaciones/page.tsx`, `atcStatus` se calcula por índice del array mock (`idx === 0..2`) en lugar de métricas ATC reales.
    2. Agregar filtros por academia/estado en `/supervisor/rutas` y `/certificaciones`.
    3. Configurar `OPENAI_API_KEY` y `OPENROUTER_API_KEY` en `.env.local` para activar Coaching en vivo y Evaluador IA completo.
  - **Mejora futura (siguiente fase del roadmap):**
    1. Persistencia real en BD (`S5-02`) para que aprobar Modo Examen actualice automáticamente `/mi-ruta`, `/mis-certificaciones` y `/supervisor/rutas`.
    2. CRUD dinámico en `/admin/rutas` y `/admin/escenarios` (actualmente en modo consulta estructural) y autenticación real en reemplazo del selector en `localStorage` (`RFC-0019`).
- **Conclusión:** ATENEA está **lista para iniciar Prioridad 3** sin bloqueos técnicos ni de runtime.

---

## SECCIÓN 12: RFC-0031 — IMPLEMENTACIÓN DEL ADMINISTRADOR DE ESCENARIOS (PRIORIDAD 3A)

- **Fecha:** 2026-12-03
- **Estado:** Implementado (Prioridad 3A completada; pendiente Prioridad 3B — Personas IA Dinámicas)
- **Alcance implementado:**
  1. **Dominio y validación ([lib/domain/admin-scenarios.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/admin-scenarios.ts)):** Modelo `AdminScenario` con los 8 campos (`name`, `academy`, `managementType`, `objective`, `difficulty`, `initialHostility`, `maxHostility`, `status`), control de `version` y `parentScenarioId`, preparado para 5 academias (`comercial`, `atc`, `fidelizaciones`, `reclamos`, `atencion-tecnologica`).
  2. **Persistencia JSON desacoplada ([lib/admin/scenarios-store.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/admin/scenarios-store.ts)):** Repositorio en `data/admin-scenarios.json` con siembra inicial automática de los 15 escenarios actuales (5 Comercial + 10 ATC), preparado para migración futura a base de datos.
  3. **API REST ([app/api/admin/scenarios/route.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/api/admin/scenarios/route.ts) y [app/api/admin/scenarios/[id]/route.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/api/admin/scenarios/%5Bid%5D/route.ts)):** Operaciones `GET`, `POST` (crear) y `PATCH` (`update`, `duplicate`, `version`, `toggle-status`).
  4. **Interfaz Administrador ([components/admin/scenario-manager.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/admin/scenario-manager.tsx) y [app/admin/escenarios/page.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/escenarios/page.tsx)):** Vista protegida por `RoleGuard permission="view:escenarios"` con filtros por academia/estado, búsqueda y acciones completas por fila.
- **Validaciones:** `pnpm typecheck` (`0`), `pnpm lint` (`0`), `pnpm build` (`81/81` páginas estáticas), pruebas E2E CRUD sobre `/api/admin/scenarios` (`201`/`200`), y operatividad confirmada en `/`, `/admin/escenarios`, `/entrenador`, `/entrenador-atc`, `/certificaciones`, `/mi-ruta` y voz Comercial/ATC (`200 OK`).

---

## SECCIÓN 13: RFC-0032 — IMPLEMENTACIÓN DE PERSONAS IA DINÁMICAS (PRIORIDAD 3B)

- **Fecha:** 2026-12-03
- **Estado:** **PRIORIDAD 3B — EN DESARROLLO**
- **Alcance implementado:**
  1. **Modelo `AiPersona` y escala 1–7 ([lib/domain/ai-personas.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/ai-personas.ts)):** Campos completos (`name`, `academy`, `clientType`, `hostilityLevel` 1–7, `personality`, `knowledgeLevel`, `urgency`, `objective`, `behavior`, `frequentPhrases`, `status`, `version`), escala oficial `Nivel 1: Muy colaborativo` → `Nivel 7: Crítico` y proyección `toAdvisorPersonaView()` para Vista Asesor (sin exponer configuración, prompts ni hostilidad técnica).
  2. **Perfiles base y persistencia JSON ([lib/admin/personas-store.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/admin/personas-store.ts)):** 6 perfiles base Comerciales (`Cliente por Precio`, `Cliente por Competencia`, `Cliente Indeciso`, `Cliente Informado`, `Cliente Desconfiado`, `Cliente Apurado`) y 6 perfiles base ATC (`Cliente Colaborativo`, `Cliente Confundido`, `Cliente Inseguro`, `Cliente Molesto`, `Cliente Hostil`, `Cliente Crítico`) persistidos en `data/ai-personas.json`.
  3. **API y Panel Administrador ([app/api/admin/personas/route.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/api/admin/personas/route.ts), [app/api/admin/personas/[id]/route.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/api/admin/personas/%5Bid%5D/route.ts), [components/admin/persona-manager.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/admin/persona-manager.tsx), [app/admin/personas-ia/page.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/personas-ia/page.tsx)):** CRUD completo (Crear, Editar, Duplicar, Versionar, Activar/Desactivar) protegido por `RoleGuard permission="view:personas-ia"`, más vista previa segura del asesor.
  4. **Relación Escenario ↔ Persona IA ([components/admin/scenario-manager.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/admin/scenario-manager.tsx), [lib/admin/scenarios-store.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/admin/scenarios-store.ts)):** Soporte multi-selección `linkedPersonaIds` (ej. `atc-facturacion` asociado a `Cliente Colaborativo`, `Cliente Molesto` y `Cliente Hostil`).
- **Validaciones:** `pnpm typecheck` (`0`), `pnpm lint` (`0`), `pnpm build` (`80/80` páginas estáticas), CRUD `/api/admin/personas` (`201`/`200`), relación Escenario ↔ Persona IA verificada, y operatividad de Comercial, ATC, Voz y Coaching (`200 OK`).

---

## SECCIÓN 14: RFC-0033 — IMPLEMENTACIÓN DEL CONSTRUCTOR DE ESCENARIOS (PRIORIDAD 3C)

- **Fecha:** 2026-12-03
- **Estado:** **PRIORIDAD 3C — COMPLETADA** (validada en `RFC-0035`)
- **Alcance implementado:**
  1. **Entidad Escenario ampliada y Validador ([lib/domain/admin-scenarios.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/domain/admin-scenarios.ts)):** Información general (`name`, `academy`, `category`, `status`), `objective`, `expectedOutcome`, dificultad (`Básico`, `Intermedio`, `Avanzado`, `Experto`), hostilidad `1..7` (`initialHostility`, `maxHostility`) y comportamiento dinámico (`Escala`, `Se mantiene`, `Disminuye`), `protocolIds` (`1..N`), `rubricIds` (`1..N`), `linkedPersonaIds` (`1..N`) y validador `validateScenarioInput()` obligatorio antes de guardar.
  2. **Persistencia JSON v2 ([lib/admin/scenarios-store.ts](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/lib/admin/scenarios-store.ts)):** Migración transparente de registros previos mediante `normalizeScenario()` y soporte estructural para las 5 academias (`Comercial`, `ATC`, `Fidelizaciones`, `Reclamos`, `Atención Tecnológica`).
  3. **Constructor Visual + Vista Previa ([components/admin/scenario-manager.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/components/admin/scenario-manager.tsx), [app/admin/escenarios/page.tsx](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/app/admin/escenarios/page.tsx)):** Panel visual por secciones (Crear, Editar, Duplicar, Versionar, Activar/Desactivar) y **Vista previa del escenario** (perfil de cliente, hostilidad, objetivo, resultado esperado, protocolos y rúbricas).
- **Validaciones:** `pnpm typecheck` (`0`), `pnpm lint` (`0`), `pnpm build` (`80/80` páginas estáticas), rechazo del validador (`400`), creación `experto`/`maxHostility=7` (`201`), versionado (`201`), activación/desactivación (`200`) y operatividad de Comercial, ATC, Personas IA, Voz, Coaching y Certificaciones (`200 OK`).

---

## SECCIÓN 15: RFC-0034 — RECUPERACIÓN DE DEPENDENCIAS

- **Fecha:** 2026-12-04
- **Estado:** Resuelto
- **Diagnóstico:**
  - `package.json` y `pnpm-lock.yaml` se encontraban íntegros, pero faltaba `node_modules\next\dist\bin\next` (`Test-Path` = `False`) debido a deshidratación/corrupción parcial de enlaces dentro de `node_modules\.pnpm` provocada por sincronización de OneDrive.
- **Acciones realizadas (sin cambios funcionales):**
  1. Reinstalación limpia de dependencias (`pnpm install` → `382/382` paquetes restaurados desde el store local de pnpm).
  2. Verificación de `node_modules\next\dist\bin\next` (`True`).
  3. Reconstrucción de `.next` con `pnpm build` (`80/80` páginas estáticas) y verificación de arranque con `pnpm start`.

---

## SECCIÓN 16: RFC-0036 — PREPARACIÓN PARA MIGRACIÓN SUPABASE + VERCEL

- **Fecha:** 2026-12-04
- **Estado:** Diseño Arquitectónico Completado (sin creación de tablas, migraciones ni cambios funcionales)
- **Entregable principal:** [ARQUITECTURA_SUPABASE_VERCEL.md](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/ARQUITECTURA_SUPABASE_VERCEL.md)
- **Resumen:**
  1. Auditoría completa de `lib/mock/*` (12 archivos), `data/*.json` (`admin-scenarios.json`, `ai-personas.json`), `lib/voice/*.generated.json` y `localStorage`.
  2. Modelo de datos PostgreSQL para Supabase (16 tablas, claves primarias/foráneas, índices y políticas RLS por rol).
  3. Diseño de integración con Supabase Auth (`administrador`, `supervisor`, `asesor`) y compatibilidad Vercel (identificando `node:fs` en `scenarios-store.ts`/`personas-store.ts` y `engines.node >= 26` como puntos clave previos al despliegue).
  4. Plan de migración en 7 fases (Conexión → Auth → Escenarios → Personas IA → Certificaciones → Historial → Conocimiento/RAG).

---

## SECCIÓN 17: RFC-0037 — REORDENAMIENTO DEL ROADMAP POR MIGRACIÓN A SUPABASE Y VERCEL

- **Fecha:** 2026-12-04
- **Estado:** Aplicado (planificación y gobernanza; sin cambios funcionales)
- **Justificación:** Con Prioridades 1–7 completadas sobre `lib/mock/*`, JSON locales (`data/*.json`) y selector temporal de roles en `localStorage`, continuar con funcionalidades avanzadas (Prioridades 8–12) incrementaría la deuda técnica y el costo de reescritura antes de desplegar en Vercel + Supabase.
- **Riesgos mitigados:**
  1. Pérdida de datos en producción por filesystem efímero/read-only en Vercel (`data/admin-scenarios.json`, `data/ai-personas.json`).
  2. Exposición de rutas administrativas sin autenticación/autorización real en servidor (`localStorage` + `RoleGuard` solo cliente).
  3. Desincronización entre módulos históricos mock y entidades dinámicas antes de construir Dashboard Ejecutivo o RAG.
- **Nuevo orden oficial:**
  - **Completado:** Prioridades 1 a 7.
  - **Fase Técnica Obligatoria (`Pendiente`):** `T1` (Arquitectura Supabase + Vercel) → `T2` (Migración de Persistencia) → `T3` (Supabase Auth).
  - **Bloqueado hasta finalizar `T1–T3`:** Prioridad 8 (Coaching Contextual), Prioridad 9 (Dashboard Ejecutivo), Prioridad 10 (Centro de Conocimiento WIN y RAG), Prioridad 11 (Multicanal) y Prioridad 12 (Plan de Carrera).
- **Dependencias futuras:** Prioridad 8 depende de historial y sesiones reales (`T2`) + identidad de usuario (`T3`); Prioridad 9 depende de métricas persistidas en Supabase (`T2`); Prioridad 10 depende de Storage + `pgvector` en Supabase (`T1`/`T2`).

---

## SECCIÓN 18: RFC-0038 — PREPARACIÓN PARA SUPABASE + VERCEL

- **Fecha:** 2026-12-07
- **Estado:** Completada (solo preparación y documentación; sin proyecto Supabase creado ni despliegue en Vercel)
- **Guía generada:** [IMPLEMENTACION_SUPABASE_VERCEL.md](file:///c:/Users/jleoni/OneDrive%20-%20winet/2.%20SERVIDOR%20LOCAL/ATENEA/roleplay-win-ia-main/IMPLEMENTACION_SUPABASE_VERCEL.md)
- **Hallazgos clave de auditoría:**
  1. **Usos de `localStorage`:** `components/auth/role-context.tsx` (`atenea.activeRole`, crítico a migrar a Supabase Auth), `components/trainer/practice-mode-selector.tsx` (`atenea.practiceMode`) y `components/trainer/use-live-coach.ts` (`gw-g4.coaching-mode`).
  2. **Variables `process.env` activas:** `ELEVENLABS_API_KEY`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_REASONING_EFFORT`, `COACH_LINE_MODEL` (más `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` para Supabase).
  3. **Riesgos previos a producción en Vercel:** ausencia de `.git` en el workspace, `"engines": { "node": ">=26" }` en `package.json`, escritura `node:fs` en `data/*.json` (`T2`) y protección solo en cliente (`RoleGuard`) para `/api/admin/*` (`T3`).
- **Decisión final:** `ATENEA está lista para iniciar migración a Supabase y Vercel.` (siguiendo la secuencia `T1 → T2 → T3`).

---

## SECCIÓN 19: RFC-0039 — HARDENING PREVIO A SUPABASE Y VERCEL

- **Fecha:** 2026-12-07
- **Dictamen final:** **`ATENEA CLOUD READY`** *(arquitectura preparada para iniciar migración controlada `T1 → T2 → T3`)*
- **Riesgos corregidos:**
  1. **Desacoplamiento de persistencia (`ScenarioRepository` / `PersonaRepository`):** Creados `lib/repositories/scenario-repository.ts` y `lib/repositories/persona-repository.ts`, conectados en `/admin/escenarios`, `/admin/personas-ia`, `/api/admin/scenarios*` y `/api/admin/personas*` para intercambiar JSON → Supabase sin tocar UI ni rutas.
  2. **Autorización server-side centralizada:** Creado `lib/auth/server-auth.ts` (`requireRole`, `requireAdmin`, `requireSupervisor`) e integrado en `/api/admin/scenarios*` y `/api/admin/personas*`, listo para activar `SUPABASE_AUTH_ENFORCED=true` en `T3`.
  3. **Compatibilidad Node.js 22 LTS (Vercel):** Actualizado `"engines": { "node": ">=22" }` en `package.json` tras confirmar que ninguna dependencia exige Node 26.
- **Validaciones técnicas:** `pnpm typecheck` (`0`), `pnpm lint` (`0`), `pnpm build` (`80/80` páginas estáticas) y `pnpm start` (`200 OK` en `/`, `/admin/escenarios`, `/admin/personas-ia`, `/api/admin/scenarios`, `/api/admin/personas`).

---

## SECCIÓN 20: RFC-0049 — CORRECCIÓN DE ELEVENLABS EN PRODUCCIÓN

- **Fecha:** 2026-12-11
- **Estado:** Resuelto y validado en producción
- **Diagnóstico:**
  - En `.env.local` se encontraban configuradas `ELEVENLABS_API_KEY` y `OPENAI_API_KEY`.
  - En código (`lib/voice/server.ts`, `app/api/voice/token/route.ts`, `app/api/voice/conversations/[id]/route.ts`) todas las rutas de voz leen exclusivamente `process.env.ELEVENLABS_API_KEY?.trim()` con `export const dynamic = "force-dynamic"`, sin nombres alternativos ni inconsistentes.
  - En Vercel (`atenas`, `prj_0HPKEgV2PiPrPn28YasYWlUhY69M`), `ELEVENLABS_API_KEY` fue actualizada y `OPENAI_API_KEY` agregada, pero el dominio de producción `atenas-roleplay-ia.vercel.app` seguía apuntando al despliegue anterior (`dpl_2jXNnqL9Ksoj1WbKyqWc9atFFsis`), anterior a la carga de la clave, provocando el error `503 voice_not_configured` (`"La práctica por voz no está configurada en este entorno (falta la clave de ElevenLabs)."`).
- **Corrección:**
  - Reasignado el alias de producción `atenas-roleplay-ia.vercel.app` al despliegue actualizado con las variables vigentes y verificado redespliegue completo en Vercel desde `main`.
- **Validación:**
  - `GET https://atenas-roleplay-ia.vercel.app/api/voice/token?scenarioId=facturacion` (ATC): `200 OK` con token WebRTC y `conversationId` válidos de ElevenLabs.
  - `GET https://atenas-roleplay-ia.vercel.app/api/voice/token?personaId=per-precio` (Comercial): `200 OK` con token WebRTC y `conversationId` válidos de ElevenLabs.
  - Verificación local (`pnpm typecheck`, `pnpm lint`, `pnpm build`) sin errores.
- **Resultado final:** Integración de ElevenLabs operativa en producción para Comercial por voz y ATC por voz, sin mensajes de ausencia de clave.

---

## SECCIÓN 21: RFC-0050 — RESTAURACIÓN Y MODERNIZACIÓN DEL ACCESO CORPORATIVO

- **Fecha:** 2026-12-11
- **Estado:** Resuelto y publicado
- **Objetivo:** Establecer `/login` como punto de entrada corporativo único con identidad visual WIN/ATENEA (`atenea_logo_casco_v2` como logo principal y `Logo_WIN` como respaldo secundario), autenticación vinculada a Supabase Auth, recuperación de contraseña (`Olvidé mi contraseña`), validación de primer ingreso en `public.users` y eliminación total del selector manual de perfil (`RoleSwitcher`).
- **Componentes modificados:**
  - `public/brand/atenea_logo_casco_v2.jpg`, `public/brand/Logo_WIN.png`
  - `lib/auth/corporate-user.ts`, `components/auth/role-context.tsx` (eliminado `components/auth/role-switcher.tsx`)
  - `components/shell/top-bar.tsx`, `components/shell/app-shell.tsx`, `app/layout.tsx`, `proxy.ts`
  - `app/login/page.tsx`, `app/primer-ingreso/page.tsx`, `package.json` (`@supabase/ssr`, `@supabase/supabase-js`)
- **Pruebas realizadas:**
  - Auditoría de esquema y políticas RLS de `public.users` en Supabase (`roleplay-win-ia`).
  - Verificación de tipos TypeScript en los módulos de autenticación y shell.
  - Despliegue y verificación en Vercel (`atenas-roleplay-ia.vercel.app`).
- **Resultado final:** Acceso corporativo único operativo con `Rol = obtenido desde Supabase` y redirección automática para `Asesor`, `Supervisor` y `Administrador`.

---

## SECCIÓN 22: RFC-0051 — USUARIOS CORPORATIVOS Y TRAZABILIDAD SUPABASE

- **Fecha:** 2026-12-11
- **Estado:** Completado y validado en producción
- **Objetivo:** Garantizar las 40 cuentas de asesores (`capa01@formacionwin.pe` a `capa40@formacionwin.pe`) en Supabase Auth, completar el registro de primer ingreso (`DNI`, `PTP` o `CE` + selección de academia), auditar cambios de academia y reforzar la trazabilidad y seguridad RLS.
- **Hallazgos y acciones:**
  - Auditoría de `auth.users` y `public.users`: 40 de 40 cuentas `capa01`–`capa40` ya existían sin duplicados (0 cuentas nuevas creadas, 40 cuentas habilitadas con rol `Asesor` y estado `Activo`).
  - Migración `20261211_rfc0051_users_ptp_and_academy_history.sql`: soporte `PTP` en `users_tipo_documento_check`, creación de `public.user_academy_history` con RLS y trigger `trg_log_user_academy_change`.
  - Seguridad API: `/api/sessions` exige sesión autenticada y aplica aislamiento por `Asesor` (solo sus sesiones y academias), `Supervisor` (solo su `equipo`) y `Administrador` (acceso total).
  - Gestión administrativa: `/admin/usuarios` + `/api/admin/users` permiten consultar usuarios, corregir academias y revisar el historial de modificaciones.
- **Resultado final:** Trazabilidad, seguridad RLS y gestión de academias operativas en Supabase, GitHub y Vercel.




---

## SECCIÓN 26: RFC-0056 Y RFC-0056A — AUDITORÍA DEL ROADMAP, HEURÍSTICA Y COACHING ACTUAL

- **Fecha:** 2026-12-16
- **Prioridad:** Crítica
- **Estado:** Completado (`RFC-0056` + `RFC-0056A`)
- **Resumen de auditoría de prioridades (evidencia en código, RLS y Supabase `whvmambtokpdfjsasrjc`):**
  - `COMPLETADA`: **P1** (Perfiles y roles), **P5** (Constructor de Escenarios — con deuda de migración JSON→Supabase), **P6** (Personas IA — con deuda de migración JSON→Supabase).
  - `PARCIAL`: **P2** (Academias), **P3** (Rutas de aprendizaje: `4` rutas, `0` asignaciones), **P4** (Certificaciones: `0` registros reales), **P7** (Modo Examen: `0` asignaciones en BD), **P8** (Coaching Contextual — siguiente prioridad activa), **P10** (Conocimiento + RAG: `59` documentos, sin vectorización RAG).
  - `PENDIENTE`: **P9** (Dashboard Ejecutivo), **P11** (Simulador Multicanal), **P12** (Plan de Carrera).
- **Hallazgos heurísticos prioritarios (Jakob Nielsen):**
  - Severidad 4: vistas de Supervisor (`/supervisor/*` y `/coaching`) leen `lib/mock/advisors.ts` en vez de `practice_sessions` reales de su equipo en Supabase.
  - Severidad 3: `/evaluaciones` local usa estado demo; coach en vivo sin fallback por reglas locales si falla OpenAI.
  - Severidad 2: `/admin/conocimiento`, `/admin/integraciones`, `/admin/certificaciones` con datos estáticos.
- **RFC-0056A — Auditoría del Coaching Actual (Primera tarea de P8):**
  - Inventario completo de endpoints (`/api/coach`, `/api/coach/atc`, `/api/coach/line`), motores por reglas (`select.ts`, `atc-select.ts`, `atc-heuristics.ts`, `assignPractice`), dependencia de `OPENAI_API_KEY` (`gpt-6-luna`), ausencia actual de lectura desde Supabase y brechas a resolver en las siguientes subtareas de **P8**.


---

## SECCIÓN 27: RFC-0057 — TAREA 1 (CORRECCIONES CRÍTICAS: ASESOR, SUPERVISOR Y ADMINISTRADOR)

- **Fecha:** 2026-12-16
- **Estado:** Tarea 1 completada y validada (esperando confirmación del usuario para iniciar Tarea 2)
- **Alcance ejecutado:** corrección crítica de compilación y eliminación de estado demo en Vista Asesor, migración a Supabase real en Vista Supervisor (`lib/supervisor/team-data.ts` + 5 rutas) y conexión real en Vista Administrador (`conocimiento`, `integraciones`, `certificaciones`).
- **Resultados de validación:** `pnpm typecheck` (`0` errores), `pnpm build` (`exit 0`, 65/65 páginas), `eslint` (`0` errores/advertencias en los archivos modificados).


---

## SECCIÓN 28: RFC-0057-T1A — CORRECCIÓN DEFINITIVA DE ERRORES ESLINT

- **Fecha:** 2026-12-16
- **Estado:** Completada y validada (cierre definitivo de Tarea 1 de RFC-0057)
- **Resultados:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## SECCIÓN 29: RFC-0057-T2 — COMPLETAR ACADEMIAS CORPORATIVAS (PRIORIDAD 2)

- **Fecha:** 2026-12-16
- **Estado:** Completada y validada (esperando confirmación del usuario para iniciar Tarea 3)
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## SECCIÓN 30: RFC-0057-T3 — COMPLETAR RUTAS DE APRENDIZAJE (PRIORIDAD 3)

- **Fecha:** 2026-12-16
- **Estado:** Completada y validada (esperando confirmación del usuario para iniciar Tarea 4)
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).

- **Fecha:** 2026-12-16
- **Estado:** COMPLETADA Y VALIDADA
- **Tablas utilizadas:** `public.certifications`, `public.certification_rules`, `public.practice_sessions`, `public.exam_assignments`, `public.learning_paths`, `public.learning_path_assignments`, `public.advisor_identities`, `public.admin_audit_logs`.
- **Reglas implementadas:**
  - Modelo configurable por academia y nivel en `public.certification_rules` sin inventar notas mínimas (`min_score = NULL`, `is_approved = FALSE` en las 4 reglas sembradas hasta aprobación del Administrador).
  - Motor servidor `evaluateAndIssueCertification()` (`lib/certifications/engine.ts`) conectado a `POST /api/sessions` para evaluaciones oficiales (`mode === "exam"`), validando identidad histórica (`advisor_identity_id` + snapshots), academia, regla aprobada, prevención de duplicados (`Aprobada`) y trazabilidad en `admin_audit_logs`.
  - Vistas reales conectadas a Supabase: Asesor (`app/mis-certificaciones/page.tsx` + `/api/certifications/me`), Supervisor (`app/certificaciones/page.tsx` con alcance por equipo/academia) y Administrador (`app/admin/certificaciones/page.tsx` + `components/admin/certifications-manager.tsx` + `/api/admin/certificaciones` con anulación documentada y protección de puntajes históricos).
- **Archivos modificados/creados:**
  - `supabase/migrations/20261216_rfc0057_t4_certifications.sql`
  - `lib/certifications/types.ts`
  - `lib/certifications/engine.ts`
  - `app/api/sessions/route.ts`
  - `app/api/certifications/me/route.ts`
  - `app/api/admin/certificaciones/route.ts`
  - `app/mis-certificaciones/page.tsx`
  - `app/certificaciones/page.tsx`
  - `components/admin/certifications-manager.tsx`
  - `app/admin/certificaciones/page.tsx`
- **Pruebas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## RFC-0057-T5 · Completar Prioridad 7 — Modo Examen e Integración GPT

- **Fecha:** 2026-12-16
- **Estado:** COMPLETADA Y VALIDADA
- **Tablas utilizadas:** `public.exam_assignments`, `public.practice_sessions`, `public.advisor_identities`, `public.users`, `public.teams`, `public.scenarios`, `public.admin_audit_logs`.
- **Modelo GPT utilizado:** OpenAI `gpt-4o-mini` (configurable por `OPENAI_EVALUATOR_MODEL`, lectura exclusiva server-side de `OPENAI_API_KEY`) para análisis contextual de transcripciones y evidencias, manteniendo el cálculo determinista de ponderaciones oficiales (`validateEvaluation` / `atcWeightedScore`).
- **Criterios de evaluación:** Pautas oficiales Comercial (`RUBRIC`) y ATC (`ATC_RUBRIC` + manuales de casuística + `PR.ATCVOZ.007`), sin coaching en vivo, sin ayudas ni reinicios libres en Modo Examen.
- **Archivos modificados/creados:**
  - `supabase/migrations/20261216_rfc0057_t5_exam_mode.sql`
  - `lib/evaluator/server.ts`
  - `lib/evaluator/atc-server.ts`
  - `lib/trainer/exam-client.ts`
  - `app/api/evaluaciones/me/route.ts`
  - `app/api/admin/evaluaciones/route.ts`
  - `app/api/sessions/route.ts`
  - `components/trainer/voice-session.tsx`
  - `components/trainer/atc-voice-session.tsx`
  - `app/evaluaciones/page.tsx`
  - `components/admin/exams-manager.tsx`
  - `app/admin/evaluaciones/page.tsx`
- **Pruebas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## RFC-0057-T6 · Persistencia Real de Escenarios y Personas IA en Supabase

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA Y VALIDADA
- **Estado anterior:** `ScenarioRepository` y `PersonaRepository` delegaban en `scenarios-store.ts` / `personas-store.ts` con lectura/escritura local en `data/admin-scenarios.json` y `data/ai-personas.json` vía `node:fs`. En Supabase existían `10` escenarios oficiales ATC y `5` personas Comercial.
- **Registros migrados y conservados:**
  - `public.personas`: conservados `5` registros vigentes (`per-*`), migrados `12` perfiles desde `data/ai-personas.json` (`com-cliente-*` y `atc-cliente-*`) con `ON CONFLICT (id) DO NOTHING` → **`17` registros totales**.
  - `public.scenarios`: conservados `10` escenarios oficiales ATC (`baja`, `cambio-plan`, `consulta-saldo`, `facturacion`, `informacion-general`, `queja-reclamo`, `soporte-tecnico`, `suspension-temporal`, `traslado`, `validacion-identidad`), omitidos `10` duplicados locales con prefijo `atc-*`, y migrados `8` escenarios faltantes (`com-per-*` y `atc-atc-facturacion-compleja*`) → **`18` registros totales**.
- **Tablas utilizadas:** `public.scenarios`, `public.personas`, `public.admin_audit_logs`.
- **Archivos modificados/creados:**
  - `supabase/migrations/20261217_rfc0057_t6_seed_scenarios_personas.sql`
  - `lib/repositories/scenario-repository.ts`
  - `lib/repositories/persona-repository.ts`
  - `app/api/admin/scenarios/route.ts`
  - `app/api/admin/scenarios/[id]/route.ts`
  - `app/api/admin/personas/route.ts`
  - `app/api/admin/personas/[id]/route.ts`
- **Dependencia pendiente (RFC-0057-T5):** se mantiene registrada la validación en vivo de GPT hasta contar con cuota/saldo activo en `OPENAI_API_KEY` (`HTTP 429`).
- **Pruebas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## RFC-0057-T7 · Validación Heurística Integral

- **Fecha:** 2026-12-17
- **Estado de la tarea:** COMPLETADA Y VALIDADA
- **Estado global RFC-0057:** **PENDIENTE DE CIERRE FINAL** (únicamente a la espera de validación GPT en vivo de RFC-0057-T5 tras resolver cuota `HTTP 429` de `OPENAI_API_KEY`).
- **Informe heurístico:** `INFORME_VALIDACION_HEURISTICA_ATENEA.md` (10 principios de Jakob Nielsen sobre vistas Asesor, Supervisor y Administrador + auditoría de seguridad/RLS).
- **Correcciones de severidad 3 aplicadas:**
  - `app/mis-reportes/page.tsx` y `app/api/sessions/route.ts`: reemplazo de datos ficticios (`ADVISORS[0]` / `ATC_PRACTICE_SESSIONS[0]`) por consulta real `?mine=true` en `public.practice_sessions`.
  - `lib/nav/app-nav.ts`: acceso directo en barra lateral a `/admin/evaluaciones` (Administrador) y `/evaluaciones` (Supervisor).
- **Pruebas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## RFC-0058 · Creación de Administradores Corporativos en Supabase

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA Y VALIDADA
- **Correos habilitados:**
  - `ksantos@win.pe` (`auth_user_id`: `a952249b-5542-42bf-8ce1-b33b4b541986`) — Rol: `Administrador`, Estado: `Activo`, Activación: correo individual Supabase Auth enviado (`HTTP 200`).
  - `rvargasc@win.pe` (`auth_user_id`: `15da0a25-1b29-4489-9488-b21e78057fe1`) — Rol: `Administrador`, Estado: `Activo`, Activación: correo individual Supabase Auth enviado (`HTTP 200`).
- **Incidencia detectada y resuelta durante la creación:** el trigger automático de `auth.users` creó inicialmente los registros en `public.users` con `rol = 'Asesor'` y `academias_habilitadas = ['atc']`; se actualizó explícitamente a `rol = 'Administrador'` y las 5 academias corporativas, verificando el resultado final y sin alterar otros usuarios.
- **Archivos modificados:** `app/primer-ingreso/page.tsx` (configuración de contraseña individual en primer ingreso manteniendo rol/academia en solo lectura).
- **Pruebas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso).


---

## RFC-0059 · Corrección de Acceso de Administradores en Supabase Auth

- **Fecha:** 2026-12-17
- **Usuarios afectados:** `ksantos@win.pe` (`a952249b-5542-42bf-8ce1-b33b4b541986`) y `rvargasc@win.pe` (`15da0a25-1b29-4489-9488-b21e78057fe1`).
- **Causa raíz:**
  1. Ambos registros en `auth.users` figuraban con `email_confirmed = true` y `banned_until = null`, pero `has_password = false` (`last_sign_in_at = null`), provocando rechazo `"Invalid login credentials"` al intentar ingresar con contraseña.
  2. El enlace enviado previamente redirigía a `/primer-ingreso`, mientras que en producción (`WIN-CFD-GH/ATENEA-WIN-IA`) el restablecimiento de contraseña y captura de primer ingreso operan en `/login?mode=reset` (`components/auth/login-form.tsx`).
  3. Un reenvío inmediato de recuperación dentro de la ventana de 1 hora (`recovery_sent_at = 15:12 UTC`) alcanzó el límite `HTTP 429` del SMTP integrado de Supabase.
- **Pruebas realizadas:**
  - Inspección SQL en `auth.users` y `public.users`: confirmados `rol = 'Administrador'`, `estado = 'Activo'`, `auth_user_id` consistente y cero alteraciones a otros usuarios.
  - Verificación en producción: `https://atenea-rp-ia.vercel.app/login?mode=reset` → `HTTP 200`; `LoginForm` verificado con manejo seguro de errores y `resetPasswordForEmail` hacia `${window.location.origin}/login?mode=reset`.
- **Estado final:** Flujo `/login?mode=reset` operativo en producción. Cada administrador debe usar **"¿Olvidaste tu contraseña?"** en `https://atenea-rp-ia.vercel.app/login` (pasada la ventana de cooldown SMTP de 1 hora desde `15:12 UTC`, es decir, a partir de las `11:13` hora local) para establecer su contraseña individual y completar su primer ingreso. Sin contraseñas registradas.


---

## RFC-0060 · Corrección de Recuperación de Contraseñas en Producción

- **Fecha:** 2026-12-17
- **Causa raíz:** `Site URL` en Supabase (`http://localhost:3000`) sin `https://atenea-rp-ia.vercel.app/login?mode=reset` en `Redirect URLs`, más ausencia de `exchangeCodeForSession(code)` y manejo de `otp_expired` / `HTTP 429` en `components/auth/login-form.tsx`.
- **Archivos modificados:** `components/auth/login-form.tsx`, `ATENEA_WIN_IA_Roadmap_y_Checklist.md`, `BITACORA_MAESTRA_EVOLUCION.md`.
- **Configuración requerida en Supabase Dashboard:** `Site URL = https://atenea-rp-ia.vercel.app` y `Redirect URLs` con `https://atenea-rp-ia.vercel.app/login?mode=reset` y `https://atenea-rp-ia.vercel.app/**`.


---

## RFC-0060A · Corrección del Procesamiento de Enlaces de Recuperación Supabase

- **Fecha:** 2026-12-17
- **Causa raíz:** Doble intento de intercambio del parámetro PKCE `?code=` entre `createBrowserClient` (`detectSessionInUrl`) / StrictMode y `exchangeCodeForSession(code)` en `components/auth/login-form.tsx`, provocando error de código ya consumido aunque la sesión ya estuviera creada.
- **Corrección aplicada:** Implementado `resolveRecoveryCodeOnce()` con deduplicación por `code`, verificación previa y posterior con `supabase.auth.getUser()`, soporte `verifyOtp` para `token_hash` (`type=recovery`) y limpieza de URL hacia `/login?mode=reset`.
- **Archivos modificados:** `components/auth/login-form.tsx`, `ATENEA_WIN_IA_Roadmap_y_Checklist.md`, `BITACORA_MAESTRA_EVOLUCION.md`.


---

## RFC-0060B · Contador Regresivo HTTP 429 en Recuperación de Contraseñas

- **Fecha:** 2026-12-17
- **Archivos creados/modificados:** `lib/auth/recovery-cooldown.ts`, `components/auth/login-form.tsx`, `ATENEA_WIN_IA_Roadmap_y_Checklist.md`, `BITACORA_MAESTRA_EVOLUCION.md`.
- **Pruebas realizadas:**
  - Prueba unitaria controlada sobre `extractVerifiableCooldownSeconds` y `formatCountdownMmSs` (`retryAfter: 299` → `04:59`; mensaje `"after 45 seconds"` → `45`; mensaje sin tiempo `"Email rate limit exceeded"` → `null`).
  - `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), compilación en Vercel `READY`.


---

## RFC-0061 · Validación Final de Autenticación Corporativa

- **Fecha:** 2026-12-17
- **Usuarios verificados:**
  - `jleoni@win.pe`: `Administrador`, `Activo`, `has_password = true`, `primer_ingreso_completado = true`, `last_sign_in_at = 2026-12-17T20:26:55Z`.
  - `ksantos@win.pe` y `rvargasc@win.pe`: `Administrador`, `Activo`, `email_confirmed = true`, `has_password = false`, `last_sign_in_at = null` (pendiente primer ingreso real).
  - Resto de cuentas intactas (`10` Administradores activos, `40` Asesores activos).
- **Incidencias cerradas:** `RFC-0060`, `RFC-0060A`, `RFC-0060B` y refuerzo `401` en `lib/admin/users-auth.ts` para `/api/admin/usuarios/*`.
- **Incidencias pendientes:**
  - `RFC-0059`: confirmación de primer ingreso real de `ksantos@win.pe` y `rvargasc@win.pe`.
  - `RFC-0057-T5`: **VALIDACIÓN GPT PENDIENTE POR HTTP 429 OPENAI** (cuota/facturación `OPENAI_API_KEY`, independiente del límite SMTP de Supabase).
- **Siguiente prioridad:** **Prioridad 8 — Coaching Contextual**.
- **Pruebas:** `pnpm lint` (`0` errores), `pnpm typecheck` (`0` errores), `pnpm build` (`62/62` páginas), despliegue Vercel `READY`.


---

## RFC-0064 · Configuración de Acceso de Administradores

- **Fecha:** 2026-12-17
- **Usuarios configurados:** `ksantos@win.pe` (`a952249b-5542-42bf-8ce1-b33b4b541986`) y `rvargasc@win.pe` (`15da0a25-1b29-4489-9488-b21e78057fe1`).
- **Estado de autenticación:** `has_password = true`, `email_confirmed = true`, `rol = Administrador`, `estado = Activo`, `must_change_password = true`, evento `set_temporary_admin_password` registrado en `public.admin_audit_logs`.
- **Cambio obligatorio en primer ingreso:** `components/auth/login-form.tsx` y `proxy.ts` fuerzan `/login?mode=reset` cuando `must_change_password === true` y limpian la bandera al guardar la contraseña individual.
- **Validaciones:** autenticación verificada contra Supabase Auth (`auth=OK`, `must_change=True`) para ambas cuentas sin exponer credenciales ni alterar otros usuarios.
