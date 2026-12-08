-- ============================================================================
-- 0003_users_corporate_model.sql (PROPOSED — DO NOT APPLY YET)
-- Roleplay WIN IA (ATENEA) — RFC-0043
-- Corporate User Model (`public.users`), RLS Policies, Indexes & Sync Notes
-- ============================================================================
-- STATUS: Proposed architecture artifact for RFC-0043.
-- NOTE: Do NOT move to `supabase/migrations/` or apply to the live database
--       until `T2/T3` role migration (`lib/auth/roles.ts`, `role-context.tsx`,
--       `lib/auth/server-auth.ts`, and `proxy.ts`) is executed.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Corporate Users Table (`public.users`, extends `auth.users`)
-- ----------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  nombres text not null default '',
  apellidos text not null default '',
  correo text not null unique,
  dni_ce text unique,
  tipo_documento text not null default 'DNI'
    check (tipo_documento in ('DNI', 'CE')),
  cargo text not null default '',
  equipo text,
  rol text not null default 'Asesor'
    check (rol in ('Administrador', 'Supervisor', 'Asesor')),
  estado text not null default 'pendiente'
    check (estado in ('activo', 'inactivo', 'pendiente')),
  fecha_creacion timestamptz not null default now(),
  fecha_ultimo_acceso timestamptz
);

comment on table public.users is
  'Modelo corporativo de usuarios ATENEA (RFC-0043). Extiende auth.users con identidad nominal, rol corporativo y estado operativo.';

-- ----------------------------------------------------------------------------
-- 2. Indexes
-- ----------------------------------------------------------------------------

create index if not exists idx_users_rol on public.users(rol);
create index if not exists idx_users_equipo on public.users(equipo);
create index if not exists idx_users_estado on public.users(estado);
create index if not exists idx_users_correo on public.users(correo);
create index if not exists idx_users_dni_ce on public.users(dni_ce)
  where dni_ce is not null;

-- ----------------------------------------------------------------------------
-- 3. RLS Helper Functions (SECURITY DEFINER to avoid recursive RLS lookups)
-- ----------------------------------------------------------------------------
-- Best practice (RFC-0043):
--   When `app_metadata.rol` is provisioned in Supabase Auth via Admin API,
--   policies can also read `(auth.jwt() -> 'app_metadata' ->> 'rol')` directly
--   from the JWT without extra table lookups. The helpers below provide a
--   safe fallback against `public.users` while avoiding RLS recursion.

create or replace function public.current_corporate_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    nullif(auth.jwt() -> 'app_metadata' ->> 'rol', ''),
    (select u.rol from public.users u where u.id = auth.uid())
  );
$$;

create or replace function public.current_corporate_user_team()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.equipo from public.users u where u.id = auth.uid();
$$;

create or replace function public.is_corporate_user_active()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.estado = 'activo'
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) Policies
-- ----------------------------------------------------------------------------

alter table public.users enable row level security;

-- SELECT:
--   - Any authenticated user can read their own row.
--   - Administrador can read all rows.
--   - Supervisor (activo) can read users belonging to their own `equipo`.
drop policy if exists "users_select_policy" on public.users;
create policy "users_select_policy"
  on public.users for select
  to authenticated
  using (
    id = auth.uid()
    or public.current_corporate_user_role() = 'Administrador'
    or (
      public.current_corporate_user_role() = 'Supervisor'
      and public.is_corporate_user_active()
      and equipo is not null
      and equipo = public.current_corporate_user_team()
    )
  );

-- INSERT:
--   - Restricted to Administrador (normal provisioning happens via
--     service_role Admin API bulk import or `auth.users` sync trigger).
drop policy if exists "users_insert_admin" on public.users;
create policy "users_insert_admin"
  on public.users for insert
  to authenticated
  with check (public.current_corporate_user_role() = 'Administrador');

-- UPDATE:
--   - Administrador can update any column of any user.
--   - Authenticated users can update their own row ONLY without altering
--     privileged/identity-governance columns (`rol`, `estado`, `equipo`,
--     `cargo`, `correo`, `dni_ce`, `tipo_documento`).
drop policy if exists "users_update_policy" on public.users;
create policy "users_update_policy"
  on public.users for update
  to authenticated
  using (
    id = auth.uid()
    or public.current_corporate_user_role() = 'Administrador'
  )
  with check (
    public.current_corporate_user_role() = 'Administrador'
    or (
      id = auth.uid()
      and rol = (select u.rol from public.users u where u.id = auth.uid())
      and estado = (select u.estado from public.users u where u.id = auth.uid())
      and coalesce(equipo, '') = coalesce((select u.equipo from public.users u where u.id = auth.uid()), '')
      and cargo = (select u.cargo from public.users u where u.id = auth.uid())
      and correo = (select u.correo from public.users u where u.id = auth.uid())
      and coalesce(dni_ce, '') = coalesce((select u.dni_ce from public.users u where u.id = auth.uid()), '')
      and tipo_documento = (select u.tipo_documento from public.users u where u.id = auth.uid())
    )
  );

-- DELETE:
--   - Restricted to Administrador.
--   - Operational offboarding MUST prefer soft-delete (`estado = 'inactivo'`)
--     paired with `auth.admin.updateUserById(id, { ban_duration: '876000h' })`
--     to preserve historical practice sessions and certifications.
drop policy if exists "users_delete_admin" on public.users;
create policy "users_delete_admin"
  on public.users for delete
  to authenticated
  using (public.current_corporate_user_role() = 'Administrador');

-- ----------------------------------------------------------------------------
-- 5. Sync Triggers & Coexistence Notes (`auth.users` & `public.profiles`)
-- ----------------------------------------------------------------------------

-- 5.1 Proposed trigger: Provision `public.users` on `auth.users` INSERT.
-- Reads `raw_app_meta_data` (authoritative for `rol`/`estado`) with fallback
-- to `raw_user_meta_data` for non-privileged profile attributes.
create or replace function public.handle_new_corporate_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_raw_rol text;
  v_rol text;
  v_estado text;
  v_tipo_doc text;
begin
  v_raw_rol := lower(coalesce(
    nullif(new.raw_app_meta_data->>'rol', ''),
    nullif(new.raw_app_meta_data->>'role', ''),
    'asesor'
  ));

  v_rol := case v_raw_rol
    when 'administrador' then 'Administrador'
    when 'supervisor' then 'Supervisor'
    else 'Asesor'
  end;

  v_estado := coalesce(nullif(new.raw_app_meta_data->>'estado', ''), 'pendiente');
  if v_estado not in ('activo', 'inactivo', 'pendiente') then
    v_estado := 'pendiente';
  end if;

  v_tipo_doc := upper(coalesce(nullif(new.raw_user_meta_data->>'tipo_documento', ''), 'DNI'));
  if v_tipo_doc not in ('DNI', 'CE') then
    v_tipo_doc := 'DNI';
  end if;

  insert into public.users (
    id,
    nombres,
    apellidos,
    correo,
    dni_ce,
    tipo_documento,
    cargo,
    equipo,
    rol,
    estado,
    fecha_creacion
  )
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'nombres', ''), ''),
    coalesce(nullif(new.raw_user_meta_data->>'apellidos', ''), ''),
    coalesce(new.email, new.id::text || '@unknown.local'),
    nullif(new.raw_user_meta_data->>'dni_ce', ''),
    v_tipo_doc,
    coalesce(nullif(new.raw_user_meta_data->>'cargo', ''), ''),
    nullif(new.raw_user_meta_data->>'equipo', ''),
    v_rol,
    v_estado,
    coalesce(new.created_at, now())
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- NOTE (Activation step during T2/T3):
--   In `0001_initial_schema.sql`, `on_auth_user_created` currently calls
--   `public.handle_new_user()` to populate `public.profiles`.
--   During cutover, either:
--     (a) Replace `on_auth_user_created` with `public.handle_new_corporate_user()`, OR
--     (b) Keep a dual-write trigger temporarily while migrating FK references
--         from `public.profiles` to `public.users`.

-- 5.2 Proposed trigger: Sync `auth.users.last_sign_in_at` -> `fecha_ultimo_acceso`.
create or replace function public.sync_corporate_user_last_access()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.last_sign_in_at is distinct from old.last_sign_in_at
     and new.last_sign_in_at is not null then
    update public.users
       set fecha_ultimo_acceso = new.last_sign_in_at
     where id = new.id;
  end if;
  return new;
end;
$$;

-- Activation DDL (commented until T2/T3 cutover):
-- drop trigger if exists on_auth_user_last_sign_in on auth.users;
-- create trigger on_auth_user_last_sign_in
--   after update of last_sign_in_at on auth.users
--   for each row execute function public.sync_corporate_user_last_access();

-- 5.3 Coexistence & Cutover Notes with `public.profiles` (`0001_initial_schema.sql`):
--   1. Existing schema (`0001_initial_schema.sql`) defines `public.profiles`
--      with columns (`id`, `email`, `full_name`, `role` lowercase, `advisor_id`,
--      `team`, `tenure_months`, `created_at`, `updated_at`) and helper functions
--      `current_user_role()`, `current_user_advisor_id()`, `current_user_team()`.
--   2. Several tables (`personas`, `scenarios`, `practice_sessions`,
--      `learning_paths`, `learning_path_assignments`, `certifications`,
--      `knowledge_documents`) evaluate `public.current_user_role()` in their
--      RLS policies.
--   3. Transition strategy:
--      - Keep `public.profiles` intact until `T2/T3` cutover to avoid breaking
--        existing RLS policies.
--      - During cutover, backfill `public.users` from `public.profiles` (mapping
--        `role` lowercase -> `rol` Title Case, `email` -> `correo`, `team` -> `equipo`),
--        update `current_user_role()` / `current_user_team()` to read from
--        `public.users` (or JWT `app_metadata`), and deprecate `public.profiles`.
