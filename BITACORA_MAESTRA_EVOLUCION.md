

---

## RFC-0063 · Prioridad 8A — Auditoría del Coaching Contextual

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA (auditoría de solo lectura; sin cambios en simuladores, evaluadores, protocolos ni BD).
- **Informe generado:** `INFORME_AUDITORIA_COACHING_ATENEA.md`.
- **Hallazgos principales:**
  - **Operativo:** coaching en vivo Comercial (`/api/coach`, `/api/coach/line`) y ATC (`/api/coach/atc`), checklists por reglas (`LiveChecklist`, `AtcLiveChecklist`), desactivación estricta en Modo Examen y degradación controlada sin clave (`configured: false`).
  - **Parcial / Pendiente:** `/api/coach*` aún lee `PERSONA_BY_ID` / `ATC_SCENARIO_BY_ID` en lugar de `public.personas` / `public.scenarios`; Vista Supervisor (`/coaching`) usa principalmente `RUBRIC` Comercial sin adaptar automáticamente a `ATC_RUBRIC`; Vista Asesor carece de comparativa longitudinal y detección de errores recurrentes; no existe tabla dedicada de seguimiento de coaching en Supabase (`0` tablas `*coach*`).
- **Dependencia externa vigente:** `OPENAI_API_KEY` con `HTTP 429` (RFC-0057-T5).
- **Desglose aprobado:** `8A` (Auditoría, completada) → `8B` (Coaching contextual durante prácticas) → `8C` (Retroalimentación personalizada) → `8D` (Historial y seguimiento en Supabase).



---

## RFC-0064 · Configuración de Acceso de Administradores

- **Fecha:** 2026-12-17
- **Usuarios:** `ksantos@win.pe`, `rvargasc@win.pe` (`Administrador`, `Activo`, `has_password = true`, `must_change_password = true`).
- **Validaciones:** Supabase Auth (`auth=OK`, `must_change=True`), cambio obligatorio en `LoginForm` + `proxy.ts` publicado en GitHub y Vercel `READY`. Cero credenciales registradas.


---

## RFC-0065 — Creación de Usuario Corporativo (Gestión Humana)

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA
- **Alcance ejecutado:**
  1. Se verificó la inexistencia previa de `freelance.formacion@win.pe` en `auth.users` y `public.users` para evitar duplicados.
  2. Se creó el usuario en Supabase Auth (`auth_user_id: 438ab038-bb9a-46c7-94d2-655759bf1a7d`) con correo confirmado, hash bcrypt seguro de la contraseña inicial temporal y `raw_user_meta_data.must_change_password = true`.
  3. Se registró su perfil corporativo en `public.users`:
     - **Nombres:** `Luis Alexis`
     - **Apellidos:** `Sandoval Marthans`
     - **Correo:** `freelance.formacion@win.pe`
     - **Equipo:** `GESTIÓN HUMANA`
     - **Rol:** `Administrador`
     - **Estado:** `Activo`
     - **Academias habilitadas:** `comercial`, `atc`, `fidelizaciones`, `reclamos`, `atencion-tecnologica` (`academia_principal = 'atc'`)
     - **Primer ingreso:** `primer_ingreso_completado = false`, `numero_documento = NULL` (sin inventar documentos personales; se solicitarán en el primer ingreso).
  4. Se registró el evento `create_corporate_user` en `public.admin_audit_logs`.
- **Validaciones:**
  - Consulta en `public.users` + `auth.users`: todos los campos, `email_confirmed = true`, `has_password = true` y `must_change_password = true` verificados.
  - Prueba de inicio de sesión contra Supabase Auth (`/auth/v1/token?grant_type=password`): `auth=OK`, `must_change=True`, sin exponer credenciales.
  - Integridad de usuarios existentes confirmada (`11` Administradores activos, `40` Asesores activos).
- **Nota:** No se registran contraseñas en código fuente, scripts, GitHub, logs ni documentación. Se espera autorización antes de iniciar Prioridad 8B.


---

## RFC-0066 — Prioridad 8B: Coaching Contextual durante las Prácticas

- **Fecha:** 2026-12-17
- **Estado:** COMPLETADA
- **Alcance ejecutado:**
  1. **Integración con Supabase:** `lib/coach/context-resolver.ts` consulta `public.scenarios` y `public.personas` mediante `getScenarioRepository()` y `getPersonaRepository()`, resolviendo objetivo, dificultad, hostilidad y academia sin exponer prompts internos ni campos privados.
  2. **Coaching multiacademia:** `comercial` y `atc` operan con sus respectivos playbooks y pautas oficiales; `fidelizaciones`, `reclamos` y `atencion-tecnologica` devuelven estado controlado `academy_in_preparation` sin inventar reglas ni recomendaciones.
  3. **Motor determinista de reglas y manejo de HTTP 429:** `lib/coach/rules-engine.ts` clasifica etapa, objeciones/situaciones, interés/hostilidad y pasos faltantes según los protocolos oficiales de WIN cuando OpenAI no está disponible o devuelve `HTTP 429`, activando un cooldown de 60s para evitar llamadas innecesarias y eliminando errores 502/503 al asesor.
  4. **Blindaje de Modo Examen:** Se corrigió `voice-session.tsx` (que pasaba `coachingOn` en lugar de `effectiveCoachingOn` a `useLiveCoach` y `useAdaptedLine`) y `atc-voice-session.tsx`, además de rechazar `mode === "exam"` con `HTTP 403` en `/api/coach`, `/api/coach/atc` y `/api/coach/line`.
  5. **Experiencia discreta:** `CoachPanel` y `AtcCoachPanel` muestran el modo activo (`IA + Reglas` o `Reglas oficiales` / `Reglas ATC`) y el estado de disponibilidad sin interrumpir la conversación.
- **Pruebas ejecutadas:**
  - `pnpm lint`: PASSED (0 errores, 0 advertencias).
  - `pnpm typecheck`: PASSED (0 errores).
  - `pnpm build`: PASSED (`next build` exitoso, `62/62` páginas).
- **Nota:** El bloqueo externo `HTTP 429` de OpenAI queda documentado y cubierto por el motor determinista hasta que se restablezca la cuota. Las pruebas de voz en vivo con ElevenLabs en producción requieren validación manual en navegador con micrófono real.


---

## RFC-0067 — Prioridad 8C: Retroalimentación Personalizada

- **Fecha:** 2026-12-18
- **Estado:** COMPLETADA
- **Alcance ejecutado:**
  1. **Historial real en Supabase:** `lib/coach/feedback-server.ts` consulta `public.practice_sessions`, `public.users` y `public.scenarios` (escenarios activos) sin utilizar resultados simulados.
  2. **Identificación de brechas, fortalezas y evidencia:** `lib/coach/personalized-feedback.ts` evalúa los criterios oficiales de `RUBRIC` (Comercial) y `ATC_RUBRIC` (ATC), extrae citas verificables (`evaluation[].evidence` / `transcripts[]`), detecta errores recurrentes (`< 70` en 2+ sesiones) y recomienda escenarios activos de la misma academia.
  3. **Comparativa histórica:** Calcula evolución entre la práctica anterior y la última únicamente cuando existen 2 o más prácticas registradas en la academia; con 0 o 1 práctica evita inventar tendencias.
  4. **Vista Asesor y Vista Supervisor:** Se creó `/mi-retroalimentacion` (`Mi Retroalimentación`) en la navegación del asesor y se integró el análisis real por academia en `app/coaching/[advisorId]/page.tsx` para el supervisor.
  5. **Integración GPT con respaldo determinista:** Cuando OpenAI no está disponible o devuelve `HTTP 429`, la síntesis opera con reglas oficiales sin bloquear reportes.
- **Pruebas ejecutadas:**
  - `pnpm lint`: PASSED (0 errores, 0 advertencias).
  - `pnpm typecheck`: PASSED (0 errores).
  - `pnpm build`: PASSED (`next build` exitoso, `63/63` páginas).
