# GUÍA Y CHECKLIST DE IMPLEMENTACIÓN — SUPABASE + VERCEL (`RFC-0038`)

**Estado:** Preparación completada (sin ejecución de migraciones ni despliegue todavía)  
**Estrategia:** `Next.js (App Router)` + `Supabase (PostgreSQL + Auth + RLS)` + `Vercel`

---

## 1. Preparación en Supabase

### 1.1 Crear Proyecto
- [ ] Crear proyecto en Supabase (`atenea-win-ia-prod` y opcionalmente `atenea-win-ia-staging`).
- [ ] Seleccionar región cercana (ej. `us-east-1` para alinear con Vercel y ElevenLabs).
- [ ] Guardar credenciales: `Project URL`, `anon public key` y `service_role key` (solo backend).

### 1.2 Crear Tablas Base
Ejecutar DDL en el orden siguiente (respetando claves foráneas):
- [ ] `academias` (`id`, `slug`, `nombre`, `operativa`, `created_at`)
- [ ] `roles` (`id`, `slug`: `asesor` | `supervisor` | `administrador`, `nombre`, `permissions_json`)
- [ ] `users` (`id` FK → `auth.users.id`, `email`, `full_name`, `role_id` FK → `roles.id`, `supervisor_id` FK → `users.id`, `active`, `created_at`)
- [ ] `personas_ia` (`id`, `academia_id` FK, `name`, `client_type`, `hostility_level` `1..7`, `personality`, `knowledge_level`, `urgency`, `objective`, `behavior`, `frequent_phrases` JSONB, `status`, `version`, `parent_persona_id`, `updated_at`)
- [ ] `scenarios` (`id`, `academia_id` FK, `name`, `category`, `objective`, `expected_outcome`, `difficulty`, `initial_hostility` `1..7`, `max_hostility` `1..7`, `hostility_behavior`, `protocol_ids` JSONB, `rubric_ids` JSONB, `linked_persona_ids` JSONB, `status`, `version`, `parent_scenario_id`, `updated_at`)
- [ ] `learning_paths` (`id`, `academia_id` FK, `title`, `level`, `modules_json`, `active`)
- [ ] `certifications` (`id`, `academia_id` FK, `user_id` FK → `users.id`, `status`, `score`, `issued_at`, `expires_at`)
- [ ] `practice_sessions` (`id`, `user_id` FK, `academia_id` FK, `scenario_id` FK, `persona_id` FK, `mode` `training|exam`, `voice_conversation_id`, `duration_sec`, `transcript` JSONB, `created_at`)
- [ ] `evaluations` (`id`, `session_id` FK → `practice_sessions.id`, `rubric_version`, `criteria_scores` JSONB, `summary`, `created_at`)
- [ ] `results` (`id`, `session_id` FK, `user_id` FK, `total_score`, `passed`, `created_at`)
- [ ] `audit_log` (`id`, `actor_user_id` FK, `action`, `entity_type`, `entity_id`, `payload` JSONB, `created_at`)

### 1.3 Configurar Auth
- [ ] Habilitar proveedor Email/Password (y SSO/Google Workspace si aplica corporativamente).
- [ ] Deshabilitar auto-registro público si los usuarios los crea únicamente `Administrador`.
- [ ] Configurar Redirect URLs para `http://localhost:3000/**` y el dominio de producción en Vercel (`https://<tu-dominio>/**`).
- [ ] Instalar `@supabase/supabase-js` y `@supabase/ssr` en la fase `T1`/`T3`.

### 1.4 Configurar Roles y RLS
- [ ] Activar Row Level Security (`ENABLE ROW LEVEL SECURITY`) en todas las tablas.
- [ ] Política `asesor`: lectura de `scenarios` / `personas_ia` activos (vía proyección segura sin prompts/hostilidad técnica), lectura/inserción de sus propios `practice_sessions`, `evaluations`, `results`, `certifications`.
- [ ] Política `supervisor`: lectura de sesiones, resultados, rutas y certificaciones de asesores bajo su supervisión (`supervisor_id = auth.uid()`).
- [ ] Política `administrador`: CRUD completo sobre `scenarios`, `personas_ia`, `learning_paths`, `certifications`, `users`, `roles` y lectura de `audit_log`.
- [ ] Proteger `/api/admin/*` verificando sesión y rol `administrador` en servidor antes de retirar `localStorage` (`atenea.activeRole`).

---

## 2. Preparación y Despliegue en Vercel

### 2.1 Precondiciones de Código (antes de desplegar edición en producción)
- [ ] Reemplazar persistencia `node:fs` en `lib/admin/scenarios-store.ts` (`data/admin-scenarios.json`) y `lib/admin/personas-store.ts` (`data/ai-personas.json`) por queries a Supabase (`T2`), ya que el filesystem de Vercel es efímero/read-only.
- [ ] Ajustar `"engines": { "node": ">=22" }` en `package.json` (actualmente `>=26`).
- [ ] Migrar `components/auth/role-context.tsx` (`localStorage: atenea.activeRole`) a sesión real de Supabase Auth (`T3`).

### 2.2 Conectar Repositorio
- [ ] Inicializar/subir repositorio Git (actualmente el workspace no tiene `.git`).
- [ ] Conectar repositorio en Vercel (`New Project` → Framework Preset: `Next.js`, Package Manager: `pnpm`).

### 2.3 Configurar Variables de Entorno en Vercel
Configurar en **Project Settings → Environment Variables** (`Production`, `Preview`, `Development`):
- [ ] `NEXT_PUBLIC_SUPABASE_URL` (y/o `SUPABASE_URL`)
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` (y/o `SUPABASE_ANON_KEY`)
- [ ] `SUPABASE_SERVICE_ROLE_KEY` *(solo servidor)*
- [ ] `ELEVENLABS_API_KEY` *(requerida para `/api/voice/token` y `/api/voice/conversations/[id]`)*
- [ ] `OPENAI_API_KEY` *(requerida para Coaching en vivo `/api/coach*`; degradación controlada si falta)*
- [ ] `OPENROUTER_API_KEY` *(requerida para Evaluador IA `/api/evaluate*` y `/api/coach/line`)*
- [ ] Opcionales: `OPENROUTER_MODEL`, `OPENROUTER_REASONING_EFFORT`, `COACH_LINE_MODEL`

### 2.4 Configurar Dominio y Ejecutar Despliegue
- [ ] Configurar dominio personalizado y HTTPS automático en Vercel.
- [ ] Ejecutar primer deploy de Preview y validar: `/`, `/entrenador`, `/entrenador-atc`, `/admin/escenarios`, `/admin/personas-ia`, `/api/voice/token`, `/api/coach/atc`.
- [ ] Promover a Production.
