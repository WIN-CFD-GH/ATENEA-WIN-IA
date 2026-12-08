# ARQUITECTURA OBJETIVO SUPABASE + VERCEL — ATENEA (`RFC-0036`)

**Fecha:** `2026-12-04`  
**Estado:** Diseño Arquitectónico (sin ejecución de migraciones ni cambios de código en esta fase)

---

## 1. Auditoría de Persistencia Actual

| Origen actual | Archivo(s) | Función / Contenido | Módulo(s) afectado(s) | Riesgo de migración |
| :--- | :--- | :--- | :--- | :--- |
| **JSON local (`node:fs`)** | `data/admin-scenarios.json` via `lib/admin/scenarios-store.ts` | CRUD, versionado y estado de escenarios (5 academias) | `/admin/escenarios`, `/api/admin/scenarios*` | **ALTO en Vercel:** el filesystem serverless de Vercel es de solo lectura/efímero; los writes en producción no persisten entre invocaciones |
| **JSON local (`node:fs`)** | `data/ai-personas.json` via `lib/admin/personas-store.ts` | CRUD, versionado, escala 1–7 y estado de Personas IA | `/admin/personas-ia`, `/api/admin/personas*` | **ALTO en Vercel:** mismo bloqueo de escritura efímera en serverless |
| **JSON estático generado** | `lib/voice/agents.generated.json`, `lib/voice/atc-agents.generated.json` | Mapeo `personaId/scenarioId -> agentId, voiceId` de ElevenLabs | `/api/voice/token`, `/api/voice/conversations/[id]` | **BAJO:** compatible con Vercel como bundle estático; a futuro puede leerse desde tabla `voice_agents` |
| **Mock en memoria** | `lib/mock/advisors.ts` | Equipo de asesores, promedios reales vs práctica | `/`, `/supervisor/equipo`, `/supervisor/ranking`, `/coaching*`, `/certificaciones` | **MEDIO:** requiere tabla `users` + vistas/agregaciones por rol |
| **Mock en memoria** | `lib/mock/trainer.ts`, `lib/mock/atc-trainer.ts` | Catálogo de personas Comerciales, escenarios ATC y sesiones ejemplo | `/entrenador*`, `/entrenador-atc*`, `/mis-practicas`, `/mis-reportes` | **MEDIO:** convive con `AdminScenario` y `AiPersona`; debe unificarse como fuente única en Supabase |
| **Mock en memoria** | `lib/mock/learning-paths.ts` | Rutas Comercial/ATC, avance de equipo y certificaciones | `/mi-ruta`, `/mis-certificaciones`, `/supervisor/rutas`, `/admin/rutas`, `/admin/certificaciones` | **MEDIO-ALTO:** hoy aprobar un Modo Examen no actualiza el avance real |
| **Mock en memoria** | `lib/mock/calls.ts`, `lib/mock/atc-calls.ts`, `lib/mock/insights.ts`, `lib/mock/atc-insights.ts` | Llamadas reales simuladas e insights agregados | `/llamadas*`, `/llamadas/insights` | **BAJO-MEDIO:** reemplazo progresivo por tablas `calls` y `evaluations` |
| **Mock en memoria** | `lib/mock/campaigns.ts`, `lib/mock/catalog.ts`, `lib/mock/coaching.ts`, `lib/mock/rubric-bank.ts` | Campañas, catálogo comercial, coaching y banco de rúbricas | `/`, `/coaching`, `/admin/rubricas`, `/admin/protocolos` | **BAJO:** catálogos parametrizables en Supabase |
| **Estado navegador** | `components/auth/role-context.tsx` (`localStorage: atenea.activeRole`) | Selector temporal de perfil (`asesor`, `supervisor`, `administrador`) | Todo el shell (`AppSidebar`, `RoleGuard`, `RoleHome`) | **ALTO (Seguridad):** sin autenticación real; debe reemplazarse por Supabase Auth + RLS |
| **Repositorio local** | `conocimiento/` (PDF, DOCX, XLSX, MD, WAV) | Manuales, protocolos, pautas y audios de entrenamiento | `/admin/conocimiento`, `/api/evaluate/atc` | **MEDIO en Vercel:** migrar binarios a Supabase Storage y chunks/embeddings a `pgvector` |

---

## 2. Inventario de Entidades a Migrar

1. **Academias (`academies`)**: `comercial`, `atc`, `fidelizaciones`, `reclamos`, `atencion-tecnologica`.
2. **Usuarios (`users`)** y **Roles (`roles` / `user_roles`)**: `administrador`, `supervisor`, `asesor`, vinculados a `auth.users` de Supabase.
3. **Escenarios (`scenarios`)**: nombre, academia, categoría, objetivo, resultado esperado, dificultad (`basico|intermedio|avanzado|experto`), hostilidad inicial/máxima (`1..7`), comportamiento (`escalates|maintains|decreases`), versión, estado.
4. **Personas IA (`ai_personas`)**: nombre, academia, tipo de cliente, hostilidad (`1..7`), personalidad, nivel de conocimiento, urgencia, objetivo, comportamiento, frases frecuentes, versión, estado.
5. **Relación Escenario ↔ Persona IA (`scenario_personas`)**: asociación `N:M`.
6. **Protocolos (`protocols`)** y **Pautas de Calidad / Rúbricas (`rubrics`, `rubric_criteria`)**, más relaciones `scenario_protocols` y `scenario_rubrics`.
7. **Rutas de Aprendizaje (`learning_paths`, `learning_modules`, `advisor_module_progress`)**.
8. **Certificaciones (`certifications`, `advisor_certifications`)**.
9. **Sesiones e Historial de Prácticas (`practice_sessions`)**: modalidad (`training|exam`), academia, escenario, persona IA, transcripción, duración, `elevenlabs_conversation_id`.
10. **Evaluaciones y Resultados (`evaluations`, `evaluation_criteria_scores`)**: puntaje ponderado, resultado (`approved|failed`), fortalezas, oportunidades de mejora.

---

## 3. Modelo de Datos Propuesto (PostgreSQL / Supabase)

```text
academies (id PK, slug UNIQUE, name, operational, created_at)
profiles (id PK FK -> auth.users.id, full_name, email UNIQUE, role ENUM('asesor','supervisor','administrador'), supervisor_id FK -> profiles.id, active, created_at)

ai_personas (id PK, academy_id FK -> academies.id, name, client_type, hostility_level SMALLINT 1..7, personality, knowledge_level, urgency, objective, behavior, frequent_phrases JSONB, status, version INT, parent_persona_id FK -> ai_personas.id, updated_at)
scenarios (id PK, academy_id FK -> academies.id, name, category, objective, expected_outcome, difficulty, initial_hostility SMALLINT 1..7, max_hostility SMALLINT 1..7, hostility_behavior, status, version INT, parent_scenario_id FK -> scenarios.id, updated_at)

scenario_personas (scenario_id FK -> scenarios.id, persona_id FK -> ai_personas.id, PK(scenario_id, persona_id))
protocols (id PK, academy_id FK -> academies.id, code, name, version, storage_path, active)
rubrics (id PK, academy_id FK -> academies.id, name, passing_score INT, criteria JSONB, active)
scenario_protocols (scenario_id FK, protocol_id FK, PK(scenario_id, protocol_id))
scenario_rubrics (scenario_id FK, rubric_id FK, PK(scenario_id, rubric_id))

learning_paths (id PK, academy_id FK, title, level, active)
learning_modules (id PK, path_id FK -> learning_paths.id, title, order_index, required_score INT, scenario_id FK -> scenarios.id)
advisor_progress (id PK, advisor_id FK -> profiles.id, module_id FK -> learning_modules.id, status, best_score INT, updated_at, UNIQUE(advisor_id, module_id))

certifications (id PK, academy_id FK, name, min_score INT, validity_days INT, active)
advisor_certifications (id PK, advisor_id FK -> profiles.id, certification_id FK -> certifications.id, status, score INT, issued_at, expires_at)

practice_sessions (id PK, advisor_id FK -> profiles.id, academy_id FK, scenario_id FK, persona_id FK, mode ENUM('training','exam'), voice_conversation_id, duration_sec INT, transcript JSONB, created_at)
evaluations (id PK, session_id FK -> practice_sessions.id UNIQUE, total_score NUMERIC, passed BOOLEAN, criteria_scores JSONB, summary, created_at)
```

**Índices recomendados:**
- `idx_scenarios_academy_status` en `scenarios(academy_id, status)`
- `idx_personas_academy_status` en `ai_personas(academy_id, status)`
- `idx_sessions_advisor_created` en `practice_sessions(advisor_id, created_at DESC)`
- `idx_progress_advisor` en `advisor_progress(advisor_id)`
- `idx_certifications_advisor` en `advisor_certifications(advisor_id, status)`

---

## 4. Arquitectura de Autenticación (Supabase Auth + RLS)

- **Autenticación:** `@supabase/ssr` con cookies HTTP-only en Next.js App Router (Server Components, Route Handlers y Middleware).
- **Roles soportados:** `administrador`, `supervisor`, `asesor` almacenados en `profiles.role` (y sincronizados vía `app_metadata.role` o consulta server-side).
- **Eliminación progresiva de `localStorage`:**
  1. Mantener `RoleProvider` como adaptador que lea primero la sesión real de Supabase (y solo permita `RoleSwitcher` en modo demo/desarrollo cuando `NEXT_PUBLIC_DEMO_ROLE_SWITCH=true`).
  2. Proteger rutas `/api/admin/*` validando sesión + rol `administrador` en el servidor (hoy dependen solo de `RoleGuard` en cliente).
  3. Activar **Row Level Security (RLS)** en todas las tablas:
     - `asesor`: lee escenarios/personas activos (solo campos públicos vía vista `advisor_personas_view`), lee/crea sus propias `practice_sessions`, `advisor_progress` y `advisor_certifications`.
     - `supervisor`: lee progreso, sesiones y certificaciones de los asesores asignados (`supervisor_id = auth.uid()`).
     - `administrador`: acceso total a `scenarios`, `ai_personas`, `protocols`, `rubrics`, `learning_paths`, `certifications` y `profiles`.

---

## 5. Compatibilidad con Vercel

- **Variables de entorno requeridas en Vercel:**
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (solo servidor, nunca expuesta al cliente)
  - `ELEVENLABS_API_KEY`
  - `OPENAI_API_KEY` (opcional; degradación controlada si falta)
  - `OPENROUTER_API_KEY` (opcional; fallback a heurísticas/ElevenLabs)
  - `VOICE_AGENT_LLM`, `VOICE_AGENT_REASONING`, `OPENROUTER_MODEL`, `COACH_LINE_MODEL` (opcionales)
- **Rutas API (`app/api/*`) y Runtime:**
  - Todas las rutas actuales usan `export const dynamic = "force-dynamic"`, compatible con Serverless Functions de Vercel.
  - `/api/coach*` (`maxDuration = 15`) y `/api/evaluate*` compatibles con Vercel Hobby/Pro.
  - **Punto crítico:** `/api/admin/scenarios*` y `/api/admin/personas*` usan `node:fs` (`data/*.json`). Funcionan en servidor local persistente, pero **en Vercel requieren migrar el store a Supabase** antes del despliegue productivo.
- **Dependencias:** `next 16.3.5`, `react 19.3.0`, `@elevenlabs/elevenlabs-js`, `@elevenlabs/react`, `livekit-client`, `openai` son compatibles con Node.js 22/24 en Vercel (ajustar `"engines": { "node": ">=22" }` en `package.json` al desplegar, ya que actualmente indica `>=26`).

---

## 6. Plan de Migración por Fases

1. **Fase 1 — Conexión Supabase:** instalar `@supabase/supabase-js` y `@supabase/ssr`, configurar cliente server/browser y healthcheck sin alterar flujos mock.
2. **Fase 2 — Autenticación:** login con Supabase Auth, tabla `profiles`, protección server-side en `/api/admin/*` y retiro progresivo de `localStorage` (`atenea.activeRole`).
3. **Fase 3 — Escenarios:** crear tablas `academies`, `scenarios`, `protocols`, `rubrics` y migrar `lib/admin/scenarios-store.ts` desde `data/admin-scenarios.json` a Supabase.
4. **Fase 4 — Personas IA:** crear `ai_personas` y `scenario_personas`, migrar `lib/admin/personas-store.ts` desde `data/ai-personas.json` y habilitar vista segura `advisor_personas_view`.
5. **Fase 5 — Certificaciones y Rutas:** migrar `learning_paths`, `advisor_progress` y `advisor_certifications` para que aprobar un **Modo Examen** actualice el avance real.
6. **Fase 6 — Historial y Evaluaciones:** persistir `practice_sessions` y `evaluations` (reemplazando `lib/mock/calls.ts`, `trainer.ts`, `atc-trainer.ts`).
7. **Fase 7 — Repositorio de Conocimiento:** migrar `conocimiento/` a Supabase Storage + `pgvector` para RAG corporativo y evaluación documental automatizada.

---

## 7. Riesgos Identificados

1. **Escritura en filesystem local en Vercel (`CRÍTICO para despliegue`):** `scenarios-store.ts` y `personas-store.ts` usan `data/*.json`; no desplegar edición administrativa en Vercel hasta completar Fases 3 y 4.
2. **Autorización solo en cliente (`ALTO`):** `RoleGuard` protege la UI, pero `/api/admin/*` aún no verifica token de sesión en servidor; resolver en Fase 2 antes de exponer URL pública.
3. **`engines.node: ">=26"` en `package.json` (`MEDIO`):** Vercel utiliza LTS (20/22/24); verificar compatibilidad de build en Vercel.
4. **Desincronización entre `lib/mock/*` y `data/*.json` (`MEDIO`):** hoy los simuladores leen `PERSONAS` / `ATC_SCENARIOS` mientras el Constructor lee `data/*.json`; unificar en Fases 3–4.
