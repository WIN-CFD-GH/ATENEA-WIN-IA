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
