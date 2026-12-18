

### RFC-0063 — Prioridad 8A: Auditoría del Coaching Contextual
- **Estado:** COMPLETADA (solo auditoría, sin cambios de código).
- **Informe generado:** `INFORME_AUDITORIA_COACHING_ATENEA.md`.
- **División oficial de Prioridad 8:**
  - **8A. Auditoría:** Completada (`RFC-0063`). Dependencia: ninguna. Criterio: diagnóstico completo y mapa de reutilización.
  - **8B. Coaching contextual durante prácticas:** Pendiente. Dependencia: repositorio Supabase de escenarios/personas y cuota OpenAI (con fallback determinista por reglas). Criterio: detección en vivo por academia sin romper Modo Examen ni simuladores.
  - **8C. Retroalimentación personalizada:** Pendiente. Dependencia: 8B y `practice_sessions` reales por academia (`RUBRIC` / `ATC_RUBRIC`). Criterio: fortalezas, errores recurrentes, comparativa histórica y práctica recomendada en Asesor/Supervisor.
  - **8D. Historial y seguimiento en Supabase:** Pendiente. Dependencia: 8C y migración RLS en Supabase. Criterio: persistencia de planes/seguimientos de coaching con `advisor_identity_id` y segregación por academia.
- **Bloqueo vigente registrado:** se mantiene `RFC-0057-T5` (`HTTP 429` cuota `OPENAI_API_KEY`).



### RFC-0064 — Configuración de Acceso de Administradores
- **Estado:** COMPLETADA Y VALIDADA.
- **Usuarios configurados:** `ksantos@win.pe` y `rvargasc@win.pe` (`Administrador`, `Activo`, `has_password = true`, `must_change_password = true`, auditoría `set_temporary_admin_password`).
- **Cambio obligatorio de contraseña:** `components/auth/login-form.tsx` y `proxy.ts` en `WIN-CFD-GH/ATENEA-WIN-IA`.
- **Validaciones:** Supabase Auth aceptó las credenciales de ambos administradores; cero contraseñas registradas.


---

## RFC-0065 — Creación de Usuario Corporativo - Gestión Humana

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA
- **Prioridad:** ALTA
- **Usuario creado:** Luis Alexis Sandoval Marthans (`freelance.formacion@win.pe`)
- **Identificador (`auth_user_id`):** `438ab038-bb9a-46c7-94d2-655759bf1a7d`
- **Equipo:** `GESTIÓN HUMANA`
- **Rol asignado:** `Administrador` (protegido contra autoedición desde la interfaz)
- **Estado:** `Activo`
- **Academias habilitadas:** `comercial`, `atc`, `fidelizaciones`, `reclamos`, `atencion-tecnologica` (principal: `atc`)
- **Seguridad y primer ingreso:**
  - Contraseña inicial temporal configurada mediante hash bcrypt en Supabase Auth (`must_change_password = true`, sin registrar credenciales en código, logs ni documentación).
  - `primer_ingreso_completado = false` y `numero_documento = NULL` (los datos faltantes como DNI/CE/PTP se completarán en el flujo de primer ingreso).
  - Validación de autenticación en Supabase Auth: `auth=OK`, `must_change=True`.
  - Registro de auditoría insertado en `public.admin_audit_logs` (`create_corporate_user`).
  - Sin modificaciones en otros usuarios (`11` Administradores activos, `40` Asesores activos).


---

## RFC-0066 — Prioridad 8B: Coaching Contextual durante las Prácticas

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA
- **Prioridad:** ALTA
- **Componentes creados / modificados:**
  - `lib/coach/context-resolver.ts` (nuevo): resolución de contexto desde `public.scenarios` y `public.personas` en Supabase (con caché TTL de 30s y respaldo seguro), validación multiacademia (`comercial`, `atc` operativas; `fidelizaciones`, `reclamos`, `atencion-tecnologica` en preparación).
  - `lib/coach/rules-engine.ts` (nuevo): motor determinista de reglas oficiales para Comercial y ATC + circuit breaker de 60s ante `HTTP 429` de OpenAI.
  - `lib/coach/types.ts`, `lib/coach/atc-types.ts`, `lib/coach/validate.ts`: soporte opcional para `scenarioId`, `academy`, `mode` (`training` | `exam`), `source` (`ai` | `rules`), `aiStatus`, `aiNotice` y `context`.
  - `app/api/coach/route.ts`, `app/api/coach/atc/route.ts`, `app/api/coach/line/route.ts`: bloqueo explícito `403` en `mode === "exam"`, respuesta `200` `academy_in_preparation` para academias sin protocolos aprobados, y fallback automático al motor de reglas oficiales ante ausencia de clave o `HTTP 429`.
  - `lib/coach/client.ts`, `components/trainer/use-live-coach.ts`, `components/trainer/use-adapted-line.ts`: envío de `academy` y `mode`, y omisión de llamadas a `/api/coach/line` cuando el coaching opera en modo `rules`.
  - `components/trainer/voice-session.tsx`, `components/trainer/atc-voice-session.tsx`: corrección de fuga en Modo Examen (`effectiveCoachingOn` en `useLiveCoach`, `useAdaptedLine` y `requestCoachTip`).
  - `components/trainer/coach-panel.tsx`, `components/trainer/atc-coach-panel.tsx`: indicador discreto (`IA + Reglas` vs `Reglas oficiales` / `Reglas ATC`) y aviso no intrusivo del estado de IA.
- **Validaciones técnicas:**
  - `pnpm lint`: 0 errores, 0 advertencias.
  - `pnpm typecheck`: 0 errores.
  - `pnpm build`: compilación exitosa (`62/62` páginas estáticas generadas).


---

## RFC-0067 — Prioridad 8C: Retroalimentación Personalizada

- **Fecha:** 2026-12-18
- **Estado:** COMPLETADA
- **Prioridad:** ALTA
- **Componentes creados / modificados:**
  - `lib/coach/personalized-feedback.ts` (nuevo): motor determinista de retroalimentación personalizada (`buildPersonalizedFeedback`) que analiza historial real (`practice_sessions`), fortalezas verificables, brechas recurrentes (`< 70` en 2+ prácticas), comparativa histórica (solo con 2+ sesiones) y recomendación de escenarios activos desde `public.scenarios`.
  - `lib/coach/feedback-server.ts` (nuevo): consulta `practice_sessions`, `public.users` y `public.scenarios` en Supabase respetando segregación por academia y enriquecimiento opcional con GPT (`gpt-4o-mini`) con respaldo determinista ante `HTTP 429`.
  - `app/api/feedback/me/route.ts` (nuevo): endpoint autenticado `GET /api/feedback/me` que devuelve la retroalimentación del asesor autenticado sin exponer datos de otros asesores.
  - `components/coaching/personalized-feedback-view.tsx` (nuevo): vista reutilizable con tarjetas de Fortalezas, Brechas y recomendaciones, Evidencia verificable, Comparativa histórica y Próxima práctica sugerida.
  - `app/mi-retroalimentacion/page.tsx` (nuevo) y `lib/nav/app-nav.ts`: nueva sección `"Mi Retroalimentación"` en Vista Asesor.
  - `app/mis-reportes/page.tsx`: enlace directo a `/mi-retroalimentacion`.
  - `app/coaching/[advisorId]/page.tsx`: integra la retroalimentación personalizada real del asesor usando su `primaryAcademy` y datos reales de Supabase.
- **Validaciones técnicas:**
  - `pnpm lint`: 0 errores, 0 advertencias.
  - `pnpm typecheck`: 0 errores.
  - `pnpm build`: compilación exitosa (`63/63` páginas estáticas generadas).
