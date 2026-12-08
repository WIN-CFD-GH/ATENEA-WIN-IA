-- ============================================================================
-- 0003_users_corporate.sql
-- RFC-0044: Tabla corporativa public.users, RLS y relación por auth_user_id
-- ============================================================================

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  nombres text not null default '',
  apellidos text not null default '',
  tipo_documento text not null default 'DNI'
    check (tipo_documento in ('DNI', 'CE')),
  numero_documento text unique,
  correo text not null unique,
  cargo text not null default '',
  equipo text not null default '',
  rol text not null default 'Asesor'
    check (rol in ('Administrador', 'Supervisor', 'Asesor')),
  estado text not null default 'Activo'
    check (estado in ('Activo', 'Inactivo', 'Pendiente')),
  primer_ingreso_completado boolean not null default false,
  fecha_creacion timestamptz not null default now(),
  fecha_actualizacion timestamptz not null default now()
);

create index if not exists idx_users_auth_user_id on public.users(auth_user_id);
create index if not exists idx_users_correo on public.users(correo);
create index if not exists idx_users_rol_estado on public.users(rol, estado);
create index if not exists idx_users_equipo on public.users(equipo);

create or replace function public.set_users_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.fecha_actualizacion = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_users_updated_at();

create or replace function public.handle_new_corporate_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rol text;
  v_raw_rol text;
begin
  v_raw_rol := coalesce(
    nullif(new.raw_app_meta_data->>'role', ''),
    nullif(new.raw_user_meta_data->>'role', ''),
    'Asesor'
  );

  v_rol := case lower(v_raw_rol)
    when 'administrador' then 'Administrador'
    when 'supervisor' then 'Supervisor'
    else 'Asesor'
  end;

  insert into public.users (
    auth_user_id,
    correo,
    rol,
    estado,
    primer_ingreso_completado
  ) values (
    new.id,
    coalesce(new.email, new.id::text || '@formacionwin.pe'),
    v_rol,
    'Activo',
    false
  )
  on conflict (auth_user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_corporate on auth.users;
create trigger on_auth_user_created_corporate
  after insert on auth.users
  for each row execute function public.handle_new_corporate_user();

-- RLS Helpers
create or replace function public.current_corporate_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select rol from public.users where auth_user_id = auth.uid();
$$;

create or replace function public.current_corporate_team()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select equipo from public.users where auth_user_id = auth.uid();
$$;

alter table public.users enable row level security;

drop policy if exists "users_select_policy" on public.users;
create policy "users_select_policy"
  on public.users for select
  to authenticated
  using (
    auth_user_id = auth.uid()
    or public.current_corporate_role() = 'Administrador'
    or (
      public.current_corporate_role() = 'Supervisor'
      and equipo <> ''
      and equipo = public.current_corporate_team()
    )
  );

drop policy if exists "users_insert_admin" on public.users;
create policy "users_insert_admin"
  on public.users for insert
  to authenticated
  with check (public.current_corporate_role() = 'Administrador');

drop policy if exists "users_update_policy" on public.users;
create policy "users_update_policy"
  on public.users for update
  to authenticated
  using (
    auth_user_id = auth.uid()
    or public.current_corporate_role() = 'Administrador'
  )
  with check (
    public.current_corporate_role() = 'Administrador'
    or (
      auth_user_id = auth.uid()
      and rol = public.current_corporate_role()
    )
  );

drop policy if exists "users_delete_admin" on public.users;
create policy "users_delete_admin"
  on public.users for delete
  to authenticated
  using (public.current_corporate_role() = 'Administrador');

-- Tarea 5: Preparar relación futura con auth_user_id en tablas operativas
alter table public.calls
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_calls_auth_user_id on public.calls(auth_user_id);

alter table public.practice_sessions
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_practice_sessions_auth_user_id on public.practice_sessions(auth_user_id);

alter table public.learning_path_assignments
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_lp_assignments_auth_user_id on public.learning_path_assignments(auth_user_id);

alter table public.certifications
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_certifications_auth_user_id on public.certifications(auth_user_id);
