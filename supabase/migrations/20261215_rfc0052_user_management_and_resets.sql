-- RFC-0052: Gestión administrativa de usuarios, identidades históricas y auditoría
-- Fecha: 2026-12-15
-- Idempotente y 100% no destructiva (no altera ni elimina datos históricos).

-- 1. Tabla de identidades históricas de asesores que utilizan cuentas genéricas (capa01..capa40)
create table if not exists public.advisor_identities (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null,
  generic_user_id uuid references public.users(id) on delete set null,
  correo_generico text not null,
  nombres text not null default '',
  apellidos text not null default '',
  tipo_documento text not null default 'DNI',
  numero_documento text,
  cargo text not null default '',
  equipo text not null default '',
  academia_principal text not null default 'atc',
  started_at timestamptz not null default now(),
  archived_at timestamptz,
  archived_by uuid,
  archived_by_email text,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_advisor_identities_auth_user_id
  on public.advisor_identities (auth_user_id, created_at desc);

create index if not exists idx_advisor_identities_generic_user_id
  on public.advisor_identities (generic_user_id, created_at desc);

create index if not exists idx_advisor_identities_status
  on public.advisor_identities (status);

-- 2. Tabla de auditoría administrativa (RFC-0052 Tarea 6)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_auth_user_id uuid,
  admin_email text,
  target_user_id uuid references public.users(id) on delete set null,
  target_auth_user_id uuid,
  target_email text,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_logs_target_user_id
  on public.admin_audit_logs (target_user_id, created_at desc);

create index if not exists idx_admin_audit_logs_created_at
  on public.admin_audit_logs (created_at desc);

-- 3. Columnas de trazabilidad histórica (nullable, sin romper simuladores ni evaluadores)
alter table public.practice_sessions
  add column if not exists advisor_identity_id uuid references public.advisor_identities(id) on delete set null,
  add column if not exists advisor_full_name_snapshot text,
  add column if not exists advisor_document_snapshot text,
  add column if not exists advisor_academy_snapshot text;

create index if not exists idx_practice_sessions_advisor_identity_id
  on public.practice_sessions (advisor_identity_id);

alter table public.certifications
  add column if not exists advisor_identity_id uuid references public.advisor_identities(id) on delete set null,
  add column if not exists advisor_full_name_snapshot text,
  add column if not exists advisor_document_snapshot text,
  add column if not exists advisor_academy_snapshot text;

create index if not exists idx_certifications_advisor_identity_id
  on public.certifications (advisor_identity_id);

alter table public.exam_assignments
  add column if not exists advisor_identity_id uuid references public.advisor_identities(id) on delete set null,
  add column if not exists advisor_full_name_snapshot text,
  add column if not exists advisor_document_snapshot text,
  add column if not exists advisor_academy_snapshot text;

create index if not exists idx_exam_assignments_advisor_identity_id
  on public.exam_assignments (advisor_identity_id);

-- 4. RLS en las nuevas tablas
alter table public.advisor_identities enable row level security;
alter table public.admin_audit_logs enable row level security;

drop policy if exists advisor_identities_select_policy on public.advisor_identities;
create policy advisor_identities_select_policy on public.advisor_identities
  for select to authenticated
  using (
    public.current_corporate_role() = 'Administrador'
    or auth_user_id = auth.uid()
  );

drop policy if exists advisor_identities_manage_admin on public.advisor_identities;
create policy advisor_identities_manage_admin on public.advisor_identities
  for all to authenticated
  using (public.current_corporate_role() = 'Administrador')
  with check (public.current_corporate_role() = 'Administrador');

drop policy if exists admin_audit_logs_select_admin on public.admin_audit_logs;
create policy admin_audit_logs_select_admin on public.admin_audit_logs
  for select to authenticated
  using (public.current_corporate_role() = 'Administrador');

drop policy if exists admin_audit_logs_insert_admin on public.admin_audit_logs;
create policy admin_audit_logs_insert_admin on public.admin_audit_logs
  for insert to authenticated
  with check (public.current_corporate_role() = 'Administrador');

-- 5. Backfill idempotente de identidades activas existentes (solo usuarios con primer ingreso completado)
insert into public.advisor_identities (
  auth_user_id,
  generic_user_id,
  correo_generico,
  nombres,
  apellidos,
  tipo_documento,
  numero_documento,
  cargo,
  equipo,
  academia_principal,
  started_at,
  status
)
select
  u.auth_user_id,
  u.id,
  u.correo,
  u.nombres,
  u.apellidos,
  u.tipo_documento,
  u.numero_documento,
  u.cargo,
  u.equipo,
  u.academia_principal,
  coalesce(u.fecha_actualizacion, u.fecha_creacion, now()),
  'active'
from public.users u
where u.primer_ingreso_completado = true
  and (btrim(u.nombres) <> '' or btrim(u.apellidos) <> '')
  and not exists (
    select 1
    from public.advisor_identities ai
    where ai.auth_user_id = u.auth_user_id
      and ai.status = 'active'
  );

-- 6. Vincular prácticas históricas sin snapshot a la identidad activa actual (sin sobrescribir existentes)
update public.practice_sessions ps
set
  advisor_identity_id = ai.id,
  advisor_full_name_snapshot = nullif(btrim(ai.nombres || ' ' || ai.apellidos), ''),
  advisor_document_snapshot = nullif(btrim(coalesce(ai.tipo_documento, 'DNI') || ' ' || coalesce(ai.numero_documento, '')), 'DNI'),
  advisor_academy_snapshot = coalesce(nullif(ps.academy, ''), ai.academia_principal)
from public.advisor_identities ai
where ai.status = 'active'
  and ai.auth_user_id = coalesce(ps.auth_user_id, ps.user_id)
  and ps.advisor_identity_id is null;

update public.certifications c
set
  advisor_identity_id = ai.id,
  advisor_full_name_snapshot = nullif(btrim(ai.nombres || ' ' || ai.apellidos), ''),
  advisor_document_snapshot = nullif(btrim(coalesce(ai.tipo_documento, 'DNI') || ' ' || coalesce(ai.numero_documento, '')), 'DNI'),
  advisor_academy_snapshot = coalesce(nullif(c.academy, ''), ai.academia_principal)
from public.advisor_identities ai
where ai.status = 'active'
  and ai.auth_user_id = coalesce(c.auth_user_id, c.user_id)
  and c.advisor_identity_id is null;

update public.exam_assignments ea
set
  advisor_identity_id = ai.id,
  advisor_full_name_snapshot = nullif(btrim(ai.nombres || ' ' || ai.apellidos), ''),
  advisor_document_snapshot = nullif(btrim(coalesce(ai.tipo_documento, 'DNI') || ' ' || coalesce(ai.numero_documento, '')), 'DNI'),
  advisor_academy_snapshot = coalesce(nullif(ea.academy, ''), ai.academia_principal)
from public.advisor_identities ai
where ai.status = 'active'
  and ai.auth_user_id = ea.auth_user_id
  and ea.advisor_identity_id is null;
