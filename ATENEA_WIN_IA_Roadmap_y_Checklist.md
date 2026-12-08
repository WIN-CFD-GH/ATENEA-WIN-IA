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
- **Estado:** `En Progreso` *(avance `RFC-0044`, `RFC-0045` y `RFC-0046` — **Implementados**)*
  - **RFC-0044 — IMPLEMENTACIÓN DE USUARIOS Y PERFIL CORPORATIVO (`Implementado`):**
    - **Usuarios creados:** 40 usuarios (`capa01@formacionwin.pe` a `capa40@formacionwin.pe`) en Supabase Auth y `public.users` con `rol = 'Asesor'`, `estado = 'Activo'`, `primer_ingreso_completado = false`.
    - **Base de datos (`supabase/migrations/0003_users_corporate.sql`):** Tabla `public.users` (`id`, `auth_user_id`, `nombres`, `apellidos`, `tipo_documento`, `numero_documento`, `correo`, `cargo`, `equipo`, `rol`, `estado`, `primer_ingreso_completado`, `fecha_creacion`, `fecha_actualizacion`), RLS por rol (`users_select_policy`, `users_insert_admin`, `users_update_policy`, `users_delete_admin`), triggers (`trg_users_updated_at`, `on_auth_user_created_corporate`) y columna `auth_user_id` agregada en `calls`, `practice_sessions`, `learning_path_assignments` y `certifications`.
    - **Flujo implementado:** `/login` (primer ingreso obligatorio), `/api/users/me` (`GET`/`PUT`), `/perfil` (edición de datos) y bloqueo en `proxy.ts` para rutas `/entrenador*` mientras `primer_ingreso_completado = false`.
    - **Validaciones:** Provisión de los 40 usuarios verificada en Supabase Auth y `public.users`, además de validación estática (`eslint` y `tsc --noEmit`). Pendiente únicamente el retiro definitivo del fallback `localStorage` para modo demo al completar el cutover de `T3`.
  - **RFC-0045 — CORRECCIÓN DE SESIÓN EN SIMULACIONES DE VOZ (`Implementado`):**
    - **Causa raíz:** Redirección `307` en `proxy.ts` sin `Cache-Control: no-store` cacheada por el prefetch de `<Link>` en `ScenarioSelector` y navegación soft `router.push("/")` en `LoginForm` tras completar el perfil corporativo (`primer_ingreso_completado`).
    - **Rutas afectadas:** `/entrenador`, `/entrenador/sesion/*`, `/entrenador-atc`, `/entrenador-atc/sesion/*`.
    - **Corrección aplicada:** `Cache-Control: no-store` y lectura robusta en `proxy.ts`, `prefetch={false}` en `components/trainer/scenario-selector.tsx`, `window.location.assign("/")` en `components/auth/login-form.tsx` y evento `atenea:profile-updated` entre `profile-editor.tsx` y `role-context.tsx`.
    - **Validaciones:** Comercial por voz, ATC por voz, persistencia de sesión `auth.users` ↔ `public.users` y cierre de sesión manual.
  - **RFC-0046 — IDENTIDAD DE USUARIO Y SEGREGACIÓN DE ACADEMIAS (`Implementado`):**
    - **Identificación en cabecera (`TopBar` / `UserMenu`):** Visualización permanente de nombre completo, correo, rol + academia y menú `Mi Perfil` / `Cerrar Sesión`.
    - **Modo Examen controlado:** Gestión por Administrador/Supervisor vía `exam_assignments` y `/api/exams`, con mensaje cuando no hay evaluaciones activadas y ejecución de `Evaluación pendiente`.
    - **Segregación por academia:** Aislamiento total entre `comercial` y `atc` (preparada para `fidelizaciones`, `reclamos`, `at`) en navegación, rutas, prácticas, reportes, certificaciones y simuladores.
    - **Base de datos (`supabase/migrations/0004_academy_and_exam_assignments.sql`):** Campos `academia_principal` y `academias_habilitadas` en `public.users` + tabla `exam_assignments`.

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
- [x] Supabase Auth
- [x] Roles Reales
- [x] Login
- [x] Sesiones
- [ ] Eliminación de `localStorage` *(fallback demo preservado hasta cutover final)*
