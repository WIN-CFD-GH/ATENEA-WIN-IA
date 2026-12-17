# INFORME DE VALIDACIÓN HEURÍSTICA INTEGRAL — ATENEA (RFC-0057-T7)

- **Fecha:** 2026-12-17
- **Alcance:** Vistas Asesor, Supervisor y Administrador, persistencia en Supabase, RLS y navegación corporativa.
- **Marco:** 10 Principios Heurísticos de Jakob Nielsen (Severidad: `0 = Sin problema`, `1 = Cosmético`, `2 = Menor`, `3 = Grave`, `4 = Crítico`).
- **Estado del RFC-0057:** Tarea 7 completada. **El RFC-0057 no se declara cerrado** mientras permanezca pendiente la validación en vivo de GPT (Tarea 5) bloqueada externamente por `HTTP 429` de cuota/facturación en `OPENAI_API_KEY`.

---

## 1. Matriz de Hallazgos y Correcciones

| ID | Pantalla / Módulo | Vista | Principio Heurístico | Severidad | Problema Observado | Corrección Aplicada / Disposición | Evidencia | Estado Final |
|---|---|---|---|---|---|---|---|---|
| **H-01** | `/mis-reportes` (`app/mis-reportes/page.tsx`) y `GET /api/sessions` | Asesor | #1 Visibilidad del estado del sistema / #2 Correspondencia con el mundo real | **3 (Grave)** | Mostraba datos mock estáticos (`ADVISORS[0]` y `ATC_PRACTICE_SESSIONS[0]`) con meta inventada `85/100` en lugar de sesiones reales del asesor. | Conectado a `GET /api/sessions?mine=true` filtrado por `auth_user_id`/`user_id` y academia habilitada; muestra estado vacío honesto cuando no hay registros. | `pnpm lint` (0), `pnpm typecheck` (0), `pnpm build` (62/62). | **Corregido** |
| **H-02** | Barra lateral (`lib/nav/app-nav.ts`) | Administrador / Supervisor | #6 Reconocimiento antes que recuerdo / #4 Consistencia y estándares | **3 (Grave)** | `/admin/evaluaciones` (Modo Examen) y `/evaluaciones` (vista Supervisor) no tenían enlace directo en el menú lateral. | Agregados `Modo Examen y Evaluaciones` (`/admin/evaluaciones`) en sección `Administración` y `Evaluaciones del Equipo` (`/evaluaciones`) en sección `Seguimiento`. | `pnpm build` + inspección de `APP_NAV_ITEMS`. | **Corregido** |
| **H-03** | APIs `/api/admin/certificaciones`, `/api/admin/scenarios/*`, `/api/admin/personas/*`, `/api/admin/evaluaciones` | Seguridad / APIs | #5 Prevención de errores / #9 Recuperación ante errores | **4 (Crítico)** | Posible acceso por fallback legado sin sesión Supabase estricta en rutas administrativas. | Exigencia estricta de sesión Supabase autenticada (`401`) + rol `administrador` activo (`403`) + auditoría en `admin_audit_logs`. | Pruebas HTTP en producción: `401` sin sesión en todas las APIs admin. | **Corregido** |
| **H-04** | `/api/evaluate` y `/api/evaluate/atc` | Simuladores / GPT | #9 Recuperación ante errores / #1 Visibilidad del estado | **3 (Grave)** | Ante `HTTP 429` de OpenAI (cuota agotada), devolvía `502` genérico sin informar límite de consumo. | Manejo explícito de `429` (`Límite de consumo o cuota de OpenAI alcanzado`) y `401/403` sin exponer credenciales. | Respuesta HTTP `429` verificada en `https://atenea-rp-ia.vercel.app/api/evaluate/atc`. | **Corregido (bloqueo externo de cuota)** |
| **H-05** | `/mis-certificaciones`, `/certificaciones`, `/admin/certificaciones` | Asesor / Supervisor / Admin | #1 Visibilidad del estado / #5 Prevención de errores | **0 (Sin problema)** | Diferenciación clara de 6 estados (`Pendiente`, `En curso`, `Aprobada`, `No aprobada`, `Vencida`, `Anulada`), reglas sin notas inventadas y anulación con motivo obligatorio. | Validado con datos reales de `public.certifications` y `public.certification_rules`. | Desplegado y verificado (`307` sin sesión, `401` APIs). | **Validado** |
| **H-06** | `/admin/escenarios` y `/admin/personas-ia` | Administrador | #3 Control y libertad del usuario / #5 Prevención de errores | **0 (Sin problema)** | Persistencia 100% en Supabase (`18` escenarios, `17` Personas IA), sin `node:fs` en producción, CRUD + duplicado + versionado + auditoría. | Validado tras migración idempotente `20261217_rfc0057_t6_seed_scenarios_personas.sql`. | `18` escenarios y `17` personas en Supabase. | **Validado** |
| **H-07** | `/entrenador` y `/entrenador-atc` (catálogos de ejemplos/llamadas) | Asesor / Supervisor | #8 Diseño estético y minimalista | **2 (Menor)** | Las páginas de llamadas históricas de demostración (`/llamadas/*`) conservan referencias estáticas de ejemplo. | Registrado como mejora futura; no afecta flujos productivos ni reportes reales del asesor. | Revisión estática `Select-String`. | **Mejora futura** |

---

## 2. Validación de Seguridad, RLS y Persistencia en Supabase

- **RLS habilitado (`rowsecurity = true`)** en las 12 tablas principales: `admin_audit_logs`, `advisor_identities`, `certification_rules`, `certifications`, `exam_assignments`, `learning_path_assignments`, `learning_paths`, `personas`, `practice_sessions`, `scenarios`, `teams`, `users`.
- **Segregación por academia:** `canAccessAcademy()` + `AcademyFilterBar` + filtros en servidor (`/api/certifications/me`, `/api/evaluaciones/me`, `/api/sessions?mine=true`, `/api/learning-paths/me`).
- **Identidades históricas:** preservación de `advisor_identity_id`, `advisor_full_name_snapshot`, `advisor_document_snapshot` y `advisor_academy_snapshot` en sesiones, exámenes y certificaciones.

---

## 3. Validaciones Técnicas

- `pnpm lint`: **0 errores, 0 advertencias**.
- `pnpm typecheck`: **0 errores**.
- `pnpm build`: **compilación exitosa (`62/62` páginas)**.
- **Producción (`https://atenea-rp-ia.vercel.app/`):** rutas protegidas devuelven `307` sin sesión y APIs privadas devuelven `401` sin autenticar.
