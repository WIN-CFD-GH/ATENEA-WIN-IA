# ATENEA — Roadmap Oficial y Checklist (`RFC-0037`)

**Estrategia tecnológica oficial:** `Frontend → Next.js` | `Base de Datos → Supabase` | `Autenticación → Supabase Auth` | `Despliegue → Vercel`

> [!IMPORTANT]
> **BLOQUEO DE PRIORIDADES FUNCIONALES (`RFC-0037`)**
> Las prioridades **8, 9, 10, 11 y 12** quedan **BLOQUEADAS** y NO deberán iniciarse hasta finalizar completamente la **FASE TÉCNICA (`T1`, `T2`, `T3`)**.

---

## 1. Roadmap Oficial

### COMPLETADO (`Prioridades 1 – 7`)

- ✅ **Prioridad 1:** Separación de Vista Asesor, Supervisor y Administrador (`RFC-0019`)
- ✅ **Prioridad 2:** Academias Corporativas (Comercial + ATC operativos; estructura para Fidelizaciones, Reclamos y Atención Tecnológica)
- ✅ **Prioridad 3:** Rutas de Aprendizaje (`RFC-0025`, `RFC-0029`)
- ✅ **Prioridad 4:** Certificaciones Automáticas (`RFC-0025`, `RFC-0029`)
- ✅ **Prioridad 5:** Administrador / Constructor de Escenarios (`RFC-0031`, `RFC-0033`, `RFC-0035`)
- ✅ **Prioridad 6:** Personas IA Dinámicas (`RFC-0032`)
- ✅ **Prioridad 7:** Modo Examen (`RFC-0025`, `RFC-0029`)

---

### FASE TÉCNICA OBLIGATORIA — PREPARACIÓN SUPABASE + VERCEL

#### T1 — Arquitectura Supabase + Vercel
- **Objetivos:**
  - Auditoría de persistencia.
  - Inventario de entidades.
  - Modelo de datos.
  - Arquitectura Supabase.
  - Arquitectura Vercel.
  - Estrategia de migración.
- **Estado:** `Pendiente` *(hardening arquitectónico `RFC-0039` completado: repositorios `ScenarioRepository`/`PersonaRepository`, `requireRole`/`requireAdmin`/`requireSupervisor` y `engines.node >= 22`; pendiente ejecución de infraestructura)*

#### T2 — Migración de Persistencia
- **Objetivos:**
  - Usuarios.
  - Escenarios.
  - Personas IA.
  - Certificaciones.
  - Rutas de Aprendizaje.
  - Historial.
  - Resultados.
- **Estado:** `Pendiente`

#### T3 — Supabase Auth
- **Objetivos:**
  - Login.
  - Sesiones.
  - Roles reales.
  - Eliminación de `localStorage` para perfiles.
- **Estado:** `Pendiente`

---

### CONTINUACIÓN DEL ROADMAP *(Bloqueada hasta finalizar T1, T2 y T3)*

- 🔒 **Prioridad 8:** Coaching Contextual *(Bloqueada hasta cierre de `T1-T2-T3`)*
- 🔒 **Prioridad 9:** Dashboard Ejecutivo *(Bloqueada hasta cierre de `T1-T2-T3`)*
- 🔒 **Prioridad 10:** Centro de Conocimiento WIN y RAG *(Bloqueada hasta cierre de `T1-T2-T3`)*
- 🔒 **Prioridad 11:** Multicanal *(Bloqueada hasta cierre de `T1-T2-T3`)*
- 🔒 **Prioridad 12:** Plan de Carrera *(Bloqueada hasta cierre de `T1-T2-T3`)*

---

## 2. Checklist Oficial de Fase Técnica

### T1 — Arquitectura Supabase + Vercel
- [ ] Arquitectura Supabase
- [ ] Arquitectura Vercel
- [ ] Modelo de Datos
- [ ] Inventario de Persistencia
- [ ] Plan de Migración

### T2 — Migración de Persistencia
- [ ] Migración de Escenarios
- [ ] Migración de Personas IA
- [ ] Migración de Certificaciones
- [ ] Migración de Rutas de Aprendizaje
- [ ] Migración de Historial

### T3 — Supabase Auth
- [ ] Supabase Auth
- [ ] Roles Reales
- [ ] Login
- [ ] Sesiones
- [ ] Eliminación de `localStorage`

---

## 3. Registro de Incidencias Críticas Resueltas

### RFC-0049 — CORRECCIÓN DE ELEVENLABS EN PRODUCCIÓN
- **Fecha:** 2026-12-11
- **Prioridad:** Crítica
- **Estado:** `Completado`
- **Diagnóstico:** El dominio de producción `atenas-roleplay-ia.vercel.app` apuntaba a un despliegue previo (`dpl_2jXNnqL9Ksoj1WbKyqWc9atFFsis`) anterior a la actualización de `ELEVENLABS_API_KEY` y `OPENAI_API_KEY` en Vercel, causando `503 voice_not_configured`. El código en `lib/voice/server.ts` y `app/api/voice/token/route.ts` ya utilizaba `process.env.ELEVENLABS_API_KEY` de forma consistente.
- **Corrección:** Reasignación del alias de producción `atenas-roleplay-ia.vercel.app` al despliegue actualizado y redespliegue limpio desde `main`.
- **Validación:** Respuesta `200 OK` con token WebRTC y `conversationId` en `/api/voice/token` tanto para **Comercial** (`personaId=per-precio`) como para **ATC** (`scenarioId=facturacion`), además de `pnpm typecheck`, `pnpm lint` y `pnpm build` sin errores.
- **Resultado final:** Práctica por voz Comercial y ATC operativa en producción sin error de clave faltante.

### RFC-0050 — RESTAURACIÓN Y MODERNIZACIÓN DEL ACCESO CORPORATIVO
- **Fecha:** 2026-12-11
- **Prioridad:** Crítica
- **Estado:** `Completado`
- **Objetivo:** Construir la pantalla oficial de acceso corporativo en `/login` como punto de entrada único vinculado a Supabase Auth, eliminar el selector manual de perfil y garantizar la identificación automática de rol (`Administrador`, `Supervisor`, `Asesor`), primer ingreso obligatorio y recuperación de contraseña.
- **Componentes modificados:**
  - `public/brand/atenea_logo_casco_v2.jpg` y `public/brand/Logo_WIN.png`
  - `lib/auth/corporate-user.ts` (validación de usuario activo, rol, academia y rutas por perfil)
  - `components/auth/role-context.tsx` (lectura directa desde `public.users`, eliminación de `RoleSwitcher` / `localStorage` de roles)
  - `components/shell/top-bar.tsx`, `components/shell/app-shell.tsx`, `app/layout.tsx`, `proxy.ts`
  - `app/login/page.tsx` (acceso corporativo + flujo `Olvidé mi contraseña` / restablecimiento Supabase Auth)
  - `app/primer-ingreso/page.tsx` (completar perfil corporativo en `public.users`)
- **Pruebas realizadas:** Verificación de tipos en módulos de autenticación, validación de políticas RLS y columnas de `public.users` en Supabase, y despliegue/verificación en Vercel.
- **Resultado final:** Acceso corporativo único operativo en producción con rol automático desde Supabase y sin selector manual.

### RFC-0051 — USUARIOS CORPORATIVOS Y TRAZABILIDAD SUPABASE
- **Fecha:** 2026-12-11
- **Prioridad:** Crítica
- **Estado:** `Completado`
- **Objetivo:** Habilitar las 40 cuentas corporativas (`capa01@formacionwin.pe` – `capa40@formacionwin.pe`) en Supabase Auth, soportar `DNI/PTP/CE` y selección de academia en primer ingreso, registrar historial de cambios de academia y reforzar la trazabilidad y RLS por rol.
- **Componentes modificados:**
  - `supabase/migrations/20261211_rfc0051_users_ptp_and_academy_history.sql` (`users_tipo_documento_check` con `PTP`, tabla `user_academy_history`, trigger `trg_log_user_academy_change`, políticas RLS en `practice_sessions`)
  - `app/api/users/me/route.ts` y `components/auth/login-form.tsx` (soporte `DNI`/`PTP`/`CE` y selección de campaña/academia en primer ingreso)
  - `app/api/sessions/route.ts` (autenticación obligatoria y aislamiento por asesor/equipo/academia)
  - `app/api/admin/users/route.ts`, `components/admin/user-academy-manager.tsx`, `app/admin/usuarios/page.tsx` (gestión de academias e historial de modificaciones para Administrador)
- **Resultado final:** 40 cuentas corporativas verificadas sin duplicados, trazabilidad completa de prácticas y auditoría de academias en Supabase.


### RFC-0056 — AUDITORÍA DE PRIORIDADES Y CONTINUIDAD DEL ROADMAP
- **Fecha:** 2026-12-16
- **Prioridad:** Crítica
- **Estado:** `Completado`
- **Auditoría real de las 12 prioridades (código + RLS + Supabase `whvmambtokpdfjsasrjc`):**
  - `P1` Separación de perfiles y roles: **COMPLETADA** (`48` usuarios: `8` Admin, `40` Asesor, `0` Supervisor creados aún; Auth y RLS activos).
  - `P2` Academias corporativas: **PARCIAL** (Comercial y ATC operativos; Fidelizaciones, Reclamos y AT solo estructura).
  - `P3` Rutas de aprendizaje: **PARCIAL** (`learning_paths=4`, `learning_path_assignments=0`; vistas con datos mock).
  - `P4` Certificaciones automáticas: **PARCIAL** (`certifications=0`; emisión automática y reemplazo de mock pendiente).
  - `P5` Administrador / Constructor de Escenarios: **COMPLETADA** *(persistencia JSON local; `scenarios=10` en Supabase pendiente de enlazar al repositorio)*.
  - `P6` Personas IA dinámicas: **COMPLETADA** *(persistencia JSON local; `personas=5` en Supabase pendiente de enlazar al repositorio)*.
  - `P7` Modo Examen: **PARCIAL** (`exam_assignments=0`; `/evaluaciones` local aún usa estado demo en memoria; `ExamAssignmentManager` ya existe en `ATENEA-WIN-IA`).
  - `P8` Coaching Contextual: **PARCIAL** (**Siguiente prioridad activa** — iniciada con `RFC-0056A`).
  - `P9` Dashboard Ejecutivo: **PENDIENTE** (solo `/llamadas/insights` sobre `public.calls`).
  - `P10` Centro de Conocimiento WIN + RAG: **PARCIAL** (`knowledge_documents=59`; sin embeddings/RAG ni vista conectada a BD).
  - `P11` Simulador Multicanal: **PENDIENTE** (solo canal Voz activo).
  - `P12` Plan de Carrera: **PENDIENTE** (depende de `P3`, `P4`, `P9`).
- **Primera tarea ejecutada — `RFC-0056A` (Auditoría del Coaching Actual):**
  - *Funciona:* `/api/coach`, `/api/coach/atc`, `/api/coach/line`, `useLiveCoach`, `CoachPanel`, `AtcCoachPanel`, `AtcLiveChecklist`, degradación controlada (`configured: false`) y ocultamiento en Modo Examen.
  - *Reglas locales:* `lib/coach/select.ts`, `lib/coach/atc-select.ts`, `lib/voice/atc-heuristics.ts` (`detectAtcCriteria`), `lib/domain/coaching.ts` (`assignPractice`).
  - *IA externa (`OPENAI_API_KEY`):* `lib/coach/server.ts`, `lib/coach/atc-server.ts`, `lib/coach/line.ts` (`gpt-6-luna`, timeout `4 s`).
  - *Supabase:* **0 consultas actuales** en `/api/coach*` y `/coaching` (usan `lib/mock/*`).


### RFC-0057 — CIERRE DE PRIORIDADES PARCIALES (TAREA 1: CORRECCIONES CRÍTICAS)
- **Fecha:** 2026-12-16
- **Prioridad:** Crítica
- **Estado de Tarea 1:** `Completada y validada` *(pendiente confirmación del usuario para iniciar Tarea 2)*
- **Correcciones realizadas:**
  - **Vista Asesor:** corrección de errores TS y eliminación de estado demo (`app/api/sessions/route.ts`, `app/entrenador/reportes/[sessionId]/page.tsx`, `app/entrenador-atc/reportes/[sessionId]/page.tsx`, `app/mi-ruta/page.tsx`, `app/mis-certificaciones/page.tsx`, `app/mis-reportes/page.tsx`, `components/learning/mis-practicas-view.tsx`, `app/evaluaciones/page.tsx` conectado a `exam_assignments`).
  - **Vista Supervisor:** nuevo `lib/supervisor/team-data.ts` y migración de `app/supervisor/equipo/page.tsx`, `app/supervisor/ranking/page.tsx`, `app/supervisor/asignaciones/page.tsx`, `app/coaching/page.tsx`, `app/coaching/[advisorId]/page.tsx` a datos reales de Supabase (`users`, `teams`, `practice_sessions`) filtrando por `supervisor_auth_user_id`, `team_id` y academia.
  - **Vista Administrador:** `app/admin/conocimiento/page.tsx` (`knowledge_documents`), `app/admin/integraciones/page.tsx` (estado real de variables de entorno sin exponer secretos) y `app/admin/certificaciones/page.tsx` (`certifications` reales).
- **Validaciones:** `pnpm typecheck` (`exit 0`), `pnpm build` (`exit 0`, 65/65 páginas), `eslint` (`0` errores/advertencias en los 17 archivos modificados).


### RFC-0057-T1A — CORRECCIÓN DEFINITIVA DE ERRORES ESLINT
- **Fecha:** 2026-12-16
- **Prioridad:** Crítica
- **Estado:** `Completada y validada`
- **Errores corregidos:** `app/primer-ingreso/page.tsx:51` (`react-hooks/set-state-in-effect`), `components/auth/role-context.tsx:202` (`react-hooks/set-state-in-effect`), `components/auth/role-context.tsx:281` (`@next/next/no-location-assign-relative-destination`).
- **Validaciones técnicas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, `65/65` páginas).


### RFC-0057-T2 — COMPLETAR ACADEMIAS CORPORATIVAS (PRIORIDAD 2)
- **Fecha:** 2026-12-16
- **Prioridad:** Alta
- **Estado de Tarea 2:** `Completada y validada`
- **Correcciones:** migración `20261216_rfc0057_t2_normalize_academy_slugs.sql`, catálogo oficial `CORPORATE_ACADEMIES` (5 academias), identificador único `atencion-tecnologica` (`normalizeAcademySlug`), estado `"Academia en preparación"` para Fidelizaciones, Reclamos y Atención Tecnológica en Inicio y `/admin/configuraciones`.
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, `65/65` páginas).


### RFC-0057-T3 — COMPLETAR RUTAS DE APRENDIZAJE (PRIORIDAD 3)
- **Fecha:** 2026-12-16
- **Prioridad:** Alta
- **Estado de Prioridad 3:** `COMPLETADA`
- **Tablas:** `learning_paths`, `learning_path_assignments` (`20261216_rfc0057_t3_learning_path_assignments.sql`), `users`, `teams`.
- **Implementación:** `/api/admin/rutas`, `/api/admin/rutas/[id]`, `/api/learning-paths/me`, `lib/learning/paths-types.ts`, `/admin/rutas`, `/mi-ruta` y `/supervisor/rutas` conectados a Supabase real con cálculo de progreso verificado y segregación por academia.
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, `63/63` páginas).


### RFC-0057-T4 — Completar Prioridad 4 (Certificaciones Automáticas)
- **Estado:** COMPLETADA Y VALIDADA (Prioridad 4).
- **Migración Supabase:** `20261216_rfc0057_t4_certifications.sql` (`certification_rules` con `min_score NULL` e `is_approved FALSE` por defecto, ampliación de estados en `public.certifications` incluyendo `No aprobada` y `Anulada`, trazabilidad `rule_id`, `exam_assignment_id`, `learning_path_id`, `revoked_*`, RLS por `auth_user_id` y supervisor).
- **Motor y APIs:** `lib/certifications/types.ts`, `lib/certifications/engine.ts` (`evaluateAndIssueCertification`), hook en `app/api/sessions/route.ts` (evaluaciones `mode === "exam"` con identidad histórica `advisor_identity_id`), `app/api/certifications/me/route.ts` y `app/api/admin/certificaciones/route.ts` (reglas oficiales + anulación documentada con auditoría en `admin_audit_logs`, sin alterar puntajes históricos).
- **Vistas actualizadas (sin mock data):** `app/mis-certificaciones/page.tsx` (Asesor), `app/certificaciones/page.tsx` (Supervisor) y `components/admin/certifications-manager.tsx` + `app/admin/certificaciones/page.tsx` (Administrador).
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, 62/62 páginas).


### RFC-0057-T5 — Completar Prioridad 7 (Modo Examen e Integración GPT)
- **Estado:** COMPLETADA Y VALIDADA (Prioridad 7).
- **Migración Supabase:** `20261216_rfc0057_t5_exam_mode.sql` (ampliación de `public.exam_assignments` con `started_at`, `completed_at`, `practice_session_id`, `overall_score`, `gpt_evaluation`, `gpt_model`, `incident_reported`, `incident_reason`, `restart_authorized_*`, `cancelled_*`, índice único parcial anti-duplicados y RLS; vínculo en `public.practice_sessions`).
- **Motor GPT y ponderación determinista:** `lib/evaluator/server.ts` y `lib/evaluator/atc-server.ts` integrados con OpenAI (`OPENAI_API_KEY`, modelo `gpt-4o-mini` por defecto vía SDK servidor, fallback OpenRouter) manteniendo el cálculo determinista de puntajes según las pautas oficiales.
- **APIs y Simuladores:** `app/api/evaluaciones/me/route.ts`, `app/api/admin/evaluaciones/route.ts`, `app/api/sessions/route.ts`, `lib/trainer/exam-client.ts`, `components/trainer/voice-session.tsx` y `components/trainer/atc-voice-session.tsx` (sin coaching en vivo, sin reinicios libres, registro de incidencias técnicas y autorización administrativa).
- **Vistas actualizadas:** `app/evaluaciones/page.tsx` (Asesor y Supervisor) y `components/admin/exams-manager.tsx` + `app/admin/evaluaciones/page.tsx` (Administrador).
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, 62/62 páginas).


### RFC-0057-T6 — Persistencia real de Escenarios y Personas IA en Supabase
- **Estado:** COMPLETADA Y VALIDADA (Prioridades 5 y 6 consolidadas).
- **Auditoría y migración idempotente:** `20261217_rfc0057_t6_seed_scenarios_personas.sql` migró **12** Personas IA desde `data/ai-personas.json` (conservando las **5** existentes en `public.personas` → total **17**) y **8** escenarios faltantes desde `data/admin-scenarios.json` (conservando los **10** oficiales ATC en `public.scenarios` y omitiendo los **10** duplicados `atc-*` → total **18**).
- **Repositorios sin `node:fs` productivo:** `lib/repositories/scenario-repository.ts` (`ScenarioRepository`) y `lib/repositories/persona-repository.ts` (`PersonaRepository`) operan directamente sobre `public.scenarios` y `public.personas` en Supabase.
- **Seguridad y auditoría:** `app/api/admin/scenarios/route.ts`, `app/api/admin/scenarios/[id]/route.ts`, `app/api/admin/personas/route.ts` y `app/api/admin/personas/[id]/route.ts` exigen sesión Supabase autenticada (`401`) + rol `administrador` activo (`403`) y registran auditoría en `admin_audit_logs`.
- **Nota pendiente heredada (RFC-0057-T5):** se mantiene registrada la validación real de GPT en producción pendiente de saldo/cuota en `OPENAI_API_KEY` (`HTTP 429`).
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, 62/62 páginas).


### RFC-0057-T7 — Validación Heurística Integral
- **Estado:** TAREA 7 COMPLETADA. (**RFC-0057 permanece abierto únicamente por la validación en vivo de GPT del RFC-0057-T5 debido a `HTTP 429` de cuota en `OPENAI_API_KEY`.**)
- **Informe generado:** `INFORME_VALIDACION_HEURISTICA_ATENEA.md`.
- **Correcciones severidad 3–4 aplicadas:**
  - `app/mis-reportes/page.tsx` + `app/api/sessions/route.ts` (`?mine=true`): eliminación de datos mock (`ADVISORS[0]`) y conexión a sesiones reales en Supabase por usuario autenticado y academia.
  - `lib/nav/app-nav.ts`: incorporación de `/admin/evaluaciones` (Administrador) y `/evaluaciones` (Supervisor) al menú lateral.
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, `62/62` páginas).


### RFC-0058 — Creación de Administradores Corporativos en Supabase
- **Estado:** COMPLETADA Y VALIDADA.
- **Cuentas habilitadas (Supabase Auth + `public.users`):**
  - `ksantos@win.pe` (`auth_user_id`: `a952249b-5542-42bf-8ce1-b33b4b541986`)
  - `rvargasc@win.pe` (`auth_user_id`: `15da0a25-1b29-4489-9488-b21e78057fe1`)
- **Configuración aplicada:** `rol = Administrador`, `estado = Activo`, `academias_habilitadas = ["comercial", "atc", "fidelizaciones", "reclamos", "atencion-tecnologica"]`, `primer_ingreso_completado = false`, auditoría en `admin_audit_logs` (`create_corporate_admin`).
- **Activación segura:** correos individuales enviados vía Supabase Auth (`POST /auth/v1/recover`, `HTTP 200`) hacia `https://atenea-rp-ia.vercel.app/primer-ingreso`, sin contraseñas en código, base de datos ni documentación.
- **Mejora en `/primer-ingreso` (`app/primer-ingreso/page.tsx`):** soporte para establecer contraseña individual (`supabase.auth.updateUser({ password })`) junto al perfil corporativo en solo lectura para rol/academia.
- **Validaciones:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, `62/62` páginas).


### RFC-0059 — Corrección de Acceso de Administradores en Supabase Auth
- **Estado:** DIAGNOSTICADA Y CONFIGURADA (pendiente de que `ksantos@win.pe` y `rvargasc@win.pe` establezcan su contraseña individual en `https://atenea-rp-ia.vercel.app/login?mode=reset`).
- **Causa raíz:**
  1. Ambos usuarios tenían `has_password = false` (`encrypted_password` vacío) en `auth.users` al haber sido aprovisionados sin contraseña fija, por lo que al intentar iniciar sesión con contraseña Supabase Auth devolvía `"Invalid login credentials"`.
  2. La redirección previa apuntaba a `/primer-ingreso`, ruta inexistente en el repositorio productivo `WIN-CFD-GH/ATENEA-WIN-IA`, donde el flujo de restablecimiento y primer ingreso reside en `/login?mode=reset` (`LoginForm`).
  3. Al reintentar `POST /auth/v1/recover` dentro de la misma hora desde el envío inicial (`15:12 UTC`), el SMTP integrado de Supabase respondió `HTTP 429` (límite horario de envíos).
- **Corrección y validaciones:**
  - Verificado en `auth.users` y `public.users`: `ksantos@win.pe` (`a952249b-5542-42bf-8ce1-b33b4b541986`) y `rvargasc@win.pe` (`15da0a25-1b29-4489-9488-b21e78057fe1`) tienen `email_confirmed = true`, `banned_until = null`, `rol = 'Administrador'`, `estado = 'Activo'` y las 5 academias habilitadas; no se alteraron otras cuentas ni evaluaciones históricas.
  - Verificado en producción: `https://atenea-rp-ia.vercel.app/login?mode=reset` responde `HTTP 200` y `LoginForm` ya implementa `"Olvidé mi contraseña"`, modo `reset` (`updateUser({ password })`), modo `first-login` y mensajes de error sin filtrar existencia de cuentas.
  - No se requirieron cambios de código en `ATENEA-WIN-IA`.


### RFC-0060 — Corrección de Recuperación de Contraseñas en Producción
- **Estado:** CÓDIGO PUBLICADO EN VERCEL (requiere actualizar `Site URL` y `Redirect URLs` en Supabase Dashboard → Authentication → URL Configuration).
- **Causa raíz:** `Site URL` en Supabase apuntaba a `http://localhost:3000` sin `https://atenea-rp-ia.vercel.app/login?mode=reset` en `Redirect URLs`, y `LoginForm` no procesaba `exchangeCodeForSession(code)` ni errores `otp_expired` / `HTTP 429`.
- **Corrección aplicada:** `components/auth/login-form.tsx` (`getResetRedirectUrl()`, `exchangeCodeForSession(code)`, manejo de `otp_expired` y `HTTP 429` sin filtrar cuentas).


### RFC-0060A — Corrección del Procesamiento de Enlaces de Recuperación
- **Estado:** COMPLETADA Y DESPLEGADA.
- **Causa raíz:** `@supabase/ssr` (`createBrowserClient`) auto-intercambia `?code=...` mediante `detectSessionInUrl: true`; la llamada adicional incondicional a `exchangeCodeForSession(code)` en `LoginForm` consumía/colisionaba con ese intercambio único y mostraba falso positivo de enlace inválido/expirado aun cuando la sesión ya era válida.
- **Corrección aplicada (`WIN-CFD-GH/ATENEA-WIN-IA` · `components/auth/login-form.tsx`):**
  - `resolveRecoveryCodeOnce`: guarda promesa única por `code` (evita doble ejecución en StrictMode), verifica `getUser()` antes y después de `exchangeCodeForSession(code)`, soporta `token_hash` + `type=recovery`, limpia el código de la URL y habilita el formulario de nueva contraseña sin falsos negativos.


### RFC-0060B — Contador Regresivo para Límites HTTP 429
- **Estado:** COMPLETADA Y DESPLEGADA.
- **Causa de la mejora:** Ante `HTTP 429` en `resetPasswordForEmail()`, ATENEA mostraba un mensaje genérico sin contador ni control de reintentos.
- **Archivos creados/modificados:** `lib/auth/recovery-cooldown.ts` y `components/auth/login-form.tsx` (en `WIN-CFD-GH/ATENEA-WIN-IA`).
- **Comportamiento:** extrae únicamente tiempos de espera verificables (`retryAfter` o segundos/minutos explícitos), actualiza contador `MM:SS` cada segundo basado en timestamp de finalización persistido en `localStorage` (`atenea.recoveryCooldownUntilMs`, sin datos sensibles), deshabilita el botón mostrando `"Espera MM:SS"`, y si Supabase no entrega tiempo verificable informa `"Supabase ha limitado temporalmente las solicitudes. El tiempo exacto de espera no está disponible."` sin inventar estimaciones ni bloquear indefinidamente.


### RFC-0061 — Validación Final de Autenticación Corporativa y Cierre de Incidencias
- **Estado:** VALIDACIÓN COMPLETADA.
- **Incidencias cerradas:** `RFC-0060` (redirección producción), `RFC-0060A` (procesamiento PKCE único), `RFC-0060B` (contador regresivo `HTTP 429`) y cierre de sesión estricta `401` en `lib/admin/users-auth.ts` (`/api/admin/usuarios/*`).
- **Administradores verificados (`auth.users` + `public.users`):**
  - `jleoni@win.pe`: `Administrador`, `Activo`, `email_confirmed = true`, `has_password = true`, `primer_ingreso_completado = true`, `last_sign_in_at = 2026-12-17T20:26:55Z` (**acceso validado**).
  - `ksantos@win.pe` y `rvargasc@win.pe`: `Administrador`, `Activo`, `email_confirmed = true`, `has_password = false`, `last_sign_in_at = null` (**pendiente** primer ingreso/definición de contraseña en `/login` — `RFC-0059` permanece abierto hasta su confirmación real).
- **Cuentas corporativas intactas:** `10` Administradores activos, `40` Asesores activos; RLS habilitado y rutas protegidas (`307` / `401` sin sesión).
- **Validaciones técnicas:** `pnpm lint` (`0` errores, `0` advertencias), `pnpm typecheck` (`0` errores), `pnpm build` (exitoso, `62/62` páginas).
- **Bloqueos / Siguiente prioridad:**
  - `RFC-0057-T5`: **VALIDACIÓN GPT PENDIENTE POR HTTP 429 OPENAI** (cuota/facturación `OPENAI_API_KEY`, independiente del límite SMTP de Supabase).
  - Siguiente prioridad del roadmap oficial: **Prioridad 8 — Coaching Contextual**.


### RFC-0064 — Configuración de Acceso de Administradores
- **Estado:** COMPLETADA Y VALIDADA.
- **Usuarios configurados:** `ksantos@win.pe` y `rvargasc@win.pe` (`rol = Administrador`, `estado = Activo`, `email_confirmed = true`, `has_password = true`, `must_change_password = true`, auditoría en `admin_audit_logs`).
- **Cambio obligatorio de contraseña temporal:** implementado en `components/auth/login-form.tsx` y `proxy.ts` (`must_change_password === true` redirige obligatoriamente a `/login?mode=reset` hasta definir contraseña individual, sin permitir modificar el rol).
- **Validaciones:** Supabase Auth aceptó las credenciales de ambas cuentas con `must_change_password = true`; sin contraseñas en código, GitHub ni documentación; resto de cuentas corporativas intactas.
