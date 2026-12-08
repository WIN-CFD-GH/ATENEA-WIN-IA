-- ============================================================================
-- 0001_initial_schema.sql
-- Roleplay WIN IA — Initial Supabase PostgreSQL Schema, Triggers & RLS Policies
-- ============================================================================

-- Ensure pgcrypto is available for gen_random_uuid()
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Trigger Helpers
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Profiles (extends auth.users)
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'asesor'
    check (role in ('asesor', 'supervisor', 'administrador')),
  advisor_id text unique,
  team text,
  tenure_months integer not null default 0 check (tenure_months >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_team on public.profiles(team);
create index if not exists idx_profiles_advisor_id on public.profiles(advisor_id);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically provision a profile row when a new auth.users record is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_full_name text;
  v_advisor_id text;
  v_team text;
begin
  v_role := coalesce(nullif(new.raw_user_meta_data->>'role', ''), 'asesor');
  if v_role not in ('asesor', 'supervisor', 'administrador') then
    v_role := 'asesor';
  end if;

  v_full_name := coalesce(
    nullif(new.raw_user_meta_data->>'full_name', ''),
    split_part(coalesce(new.email, ''), '@', 1)
  );
  v_advisor_id := nullif(new.raw_user_meta_data->>'advisor_id', '');
  v_team := nullif(new.raw_user_meta_data->>'team', '');

  insert into public.profiles (id, email, full_name, role, advisor_id, team)
  values (
    new.id,
    coalesce(new.email, new.id::text || '@unknown.local'),
    v_full_name,
    v_role,
    v_advisor_id,
    v_team
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS helper functions (SECURITY DEFINER to avoid recursive RLS lookups)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_advisor_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select advisor_id from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_team()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select team from public.profiles where id = auth.uid();
$$;

-- ----------------------------------------------------------------------------
-- 3. Personas (Comercial Roleplay Personas & Admin AI Personas)
-- ----------------------------------------------------------------------------

create table if not exists public.personas (
  id text primary key,
  name text not null,
  academy text not null default 'comercial'
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'atencion-tecnologica', 'at')),
  -- Roleplay Trainer (Comercial) fields
  archetype text not null default '',
  age integer check (age is null or age > 0),
  district text,
  difficulty text not null default 'Intermedia'
    check (difficulty in ('Básica', 'Intermedia', 'Avanzada', 'basico', 'intermedio', 'avanzado', 'experto')),
  attitude text not null default '',
  public_context text not null default '',
  opening_line text not null default '',
  hidden jsonb not null default '{}'::jsonb,
  focus_criteria text[] not null default '{}',
  source_call_id text,
  -- Admin AI Persona fields
  client_type text not null default '',
  hostility_level smallint not null default 3 check (hostility_level between 1 and 7),
  personality text not null default '',
  knowledge_level text not null default 'intermedio'
    check (knowledge_level in ('basico', 'intermedio', 'alto')),
  urgency text not null default 'media'
    check (urgency in ('baja', 'media', 'alta', 'critica')),
  objective text not null default '',
  behavior text not null default '',
  frequent_phrases text[] not null default '{}',
  status text not null default 'activo' check (status in ('activo', 'inactivo')),
  version integer not null default 1 check (version >= 1),
  parent_persona_id text references public.personas(id) on delete set null,
  source text not null default 'seed' check (source in ('seed', 'custom')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_personas_academy_status on public.personas(academy, status);

drop trigger if exists trg_personas_updated_at on public.personas;
create trigger trg_personas_updated_at
  before update on public.personas
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Scenarios (Comercial & ATC Scenarios + Admin Scenario Config)
-- ----------------------------------------------------------------------------

create table if not exists public.scenarios (
  id text primary key,
  name text not null,
  academy text not null default 'atc'
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'atencion-tecnologica', 'at')),
  category text not null default 'General',
  management_type text not null default 'General',
  description text not null default '',
  objective text not null default '',
  expected_outcome text not null default '',
  difficulty text not null default 'intermedio'
    check (difficulty in ('basico', 'intermedio', 'avanzado', 'experto')),
  -- ATC Simulator fields
  suggested_level text,
  protocol_ref text,
  requires_identity_validation boolean not null default false,
  requires_token boolean not null default false,
  customer_name text,
  customer_age integer check (customer_age is null or customer_age > 0),
  attitude text,
  public_context text,
  opening_line text,
  hidden jsonb not null default '{}'::jsonb,
  focus_criteria text[] not null default '{}',
  -- Admin Scenario fields
  initial_hostility smallint not null default 1 check (initial_hostility between 1 and 7),
  max_hostility smallint not null default 5 check (max_hostility between 1 and 7),
  hostility_behavior text not null default 'escalates'
    check (hostility_behavior in ('escalates', 'maintains', 'decreases')),
  protocol_ids text[] not null default '{}',
  rubric_ids text[] not null default '{}',
  linked_persona_ids text[] not null default '{}',
  status text not null default 'activo' check (status in ('activo', 'inactivo')),
  version integer not null default 1 check (version >= 1),
  parent_scenario_id text references public.scenarios(id) on delete set null,
  source text not null default 'seed' check (source in ('seed', 'custom')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_scenarios_hostility_bounds check (max_hostility >= initial_hostility)
);

create index if not exists idx_scenarios_academy_status on public.scenarios(academy, status);

drop trigger if exists trg_scenarios_updated_at on public.scenarios;
create trigger trg_scenarios_updated_at
  before update on public.scenarios
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Calls (Analyzed Real Calls — Comercial & ATC)
-- ----------------------------------------------------------------------------

create table if not exists public.calls (
  id text primary key,
  rubric_type text not null check (rubric_type in ('comercial', 'atc')),
  lead_id text,
  advisor_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  team text,
  customer_name text not null,
  district text,
  channel text,
  campaign_id text,
  scenario_id text references public.scenarios(id) on delete set null,
  scenario_title text,
  date_label text not null default '',
  duration_sec integer not null default 0 check (duration_sec >= 0),
  transcript_kind text not null default 'full' check (transcript_kind in ('full', 'excerpt')),
  hostility_reached smallint check (hostility_reached is null or hostility_reached between 1 and 7),
  outcome text not null,
  summary text not null default '',
  transcripts jsonb not null default '[]'::jsonb,
  scores jsonb not null default '{}'::jsonb,
  overall_score numeric(5,2) check (overall_score is null or (overall_score >= 0 and overall_score <= 100)),
  audio_bucket text,
  audio_path text,
  analyzed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_calls_advisor_id on public.calls(advisor_id);
create index if not exists idx_calls_user_id on public.calls(user_id);
create index if not exists idx_calls_team on public.calls(team);
create index if not exists idx_calls_rubric_type on public.calls(rubric_type);
create index if not exists idx_calls_analyzed_at on public.calls(analyzed_at desc);

drop trigger if exists trg_calls_updated_at on public.calls;
create trigger trg_calls_updated_at
  before update on public.calls
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Practice Sessions (Voice Roleplay Sessions — Comercial & ATC)
-- ----------------------------------------------------------------------------

create table if not exists public.practice_sessions (
  id text primary key,
  academy text not null default 'comercial'
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'atencion-tecnologica', 'at')),
  mode text not null default 'training' check (mode in ('training', 'exam')),
  advisor_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  team text,
  persona_id text references public.personas(id) on delete set null,
  scenario_id text references public.scenarios(id) on delete set null,
  date_label text not null default '',
  duration_sec integer not null default 0 check (duration_sec >= 0),
  outcome text not null,
  overall_score numeric(5,2) check (overall_score is null or (overall_score >= 0 and overall_score <= 100)),
  transcripts jsonb not null default '[]'::jsonb,
  evaluation jsonb not null default '[]'::jsonb,
  improvements jsonb not null default '[]'::jsonb,
  coaching_summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_practice_sessions_advisor_id on public.practice_sessions(advisor_id);
create index if not exists idx_practice_sessions_user_id on public.practice_sessions(user_id);
create index if not exists idx_practice_sessions_team on public.practice_sessions(team);
create index if not exists idx_practice_sessions_academy_mode on public.practice_sessions(academy, mode);
create index if not exists idx_practice_sessions_created_at on public.practice_sessions(created_at desc);

drop trigger if exists trg_practice_sessions_updated_at on public.practice_sessions;
create trigger trg_practice_sessions_updated_at
  before update on public.practice_sessions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Learning Paths & Assignments
-- ----------------------------------------------------------------------------

create table if not exists public.learning_paths (
  id text primary key,
  academy text not null
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'at')),
  academy_label text not null,
  level text not null,
  title text not null,
  description text not null default '',
  modules jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_learning_paths_academy on public.learning_paths(academy, is_active);

drop trigger if exists trg_learning_paths_updated_at on public.learning_paths;
create trigger trg_learning_paths_updated_at
  before update on public.learning_paths
  for each row execute function public.set_updated_at();

create table if not exists public.learning_path_assignments (
  id uuid primary key default gen_random_uuid(),
  learning_path_id text not null references public.learning_paths(id) on delete cascade,
  advisor_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  team text,
  module_statuses jsonb not null default '{}'::jsonb,
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100),
  status text not null default 'assigned'
    check (status in ('assigned', 'in_progress', 'completed')),
  assigned_by uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (learning_path_id, advisor_id)
);

create index if not exists idx_lp_assignments_advisor_id on public.learning_path_assignments(advisor_id);
create index if not exists idx_lp_assignments_user_id on public.learning_path_assignments(user_id);
create index if not exists idx_lp_assignments_team on public.learning_path_assignments(team);

drop trigger if exists trg_lp_assignments_updated_at on public.learning_path_assignments;
create trigger trg_lp_assignments_updated_at
  before update on public.learning_path_assignments
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Certifications
-- ----------------------------------------------------------------------------

create table if not exists public.certifications (
  id text primary key,
  name text not null,
  academy text not null
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'at')),
  academy_label text not null,
  level text not null,
  advisor_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  team text,
  advisor_name text,
  status text not null default 'Pendiente'
    check (status in ('Pendiente', 'En curso', 'Aprobada', 'Vencida')),
  score numeric(5,2) check (score is null or (score >= 0 and score <= 100)),
  practice_session_id text references public.practice_sessions(id) on delete set null,
  issued_date date,
  expires_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_certifications_advisor_id on public.certifications(advisor_id);
create index if not exists idx_certifications_user_id on public.certifications(user_id);
create index if not exists idx_certifications_team on public.certifications(team);
create index if not exists idx_certifications_academy_status on public.certifications(academy, status);

drop trigger if exists trg_certifications_updated_at on public.certifications;
create trigger trg_certifications_updated_at
  before update on public.certifications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. Knowledge Documents (Storage Metadata for .wav, .pdf, .docx, .xlsx, .md)
-- ----------------------------------------------------------------------------

create table if not exists public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  academy text not null default 'atc'
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'at', 'atencion-tecnologica')),
  category text not null,
  title text not null,
  file_name text not null,
  file_ext text not null
    check (file_ext in ('wav', 'pdf', 'docx', 'xlsx', 'md', 'txt', 'mp3', 'm4a')),
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  storage_bucket text not null
    check (storage_bucket in ('atc-calls', 'atc-manuals', 'atc-protocols')),
  storage_path text not null,
  scenario_id text references public.scenarios(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (storage_bucket, storage_path)
);

create index if not exists idx_knowledge_docs_bucket on public.knowledge_documents(storage_bucket);
create index if not exists idx_knowledge_docs_academy_cat on public.knowledge_documents(academy, category);

drop trigger if exists trg_knowledge_docs_updated_at on public.knowledge_documents;
create trigger trg_knowledge_docs_updated_at
  before update on public.knowledge_documents
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 10. Row Level Security (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.personas enable row level security;
alter table public.scenarios enable row level security;
alter table public.calls enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.learning_paths enable row level security;
alter table public.learning_path_assignments enable row level security;
alter table public.certifications enable row level security;
alter table public.knowledge_documents enable row level security;

-- ---- profiles ----
drop policy if exists "profiles_select_policy" on public.profiles;
create policy "profiles_select_policy"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or public.current_user_role() = 'administrador'
    or (
      public.current_user_role() = 'supervisor'
      and team is not null
      and team = public.current_user_team()
    )
  );

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin"
  on public.profiles for insert
  to authenticated
  with check (public.current_user_role() = 'administrador');

drop policy if exists "profiles_update_policy" on public.profiles;
create policy "profiles_update_policy"
  on public.profiles for update
  to authenticated
  using (
    id = auth.uid()
    or public.current_user_role() = 'administrador'
  )
  with check (
    public.current_user_role() = 'administrador'
    or (
      id = auth.uid()
      and role = public.current_user_role()
      and coalesce(advisor_id, '') = coalesce(public.current_user_advisor_id(), '')
      and coalesce(team, '') = coalesce(public.current_user_team(), '')
    )
  );

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles for delete
  to authenticated
  using (public.current_user_role() = 'administrador');

-- ---- personas ----
drop policy if exists "personas_select_policy" on public.personas;
create policy "personas_select_policy"
  on public.personas for select
  to authenticated
  using (
    status = 'activo'
    or public.current_user_role() in ('administrador', 'supervisor')
  );

drop policy if exists "personas_manage_admin" on public.personas;
create policy "personas_manage_admin"
  on public.personas for all
  to authenticated
  using (public.current_user_role() = 'administrador')
  with check (public.current_user_role() = 'administrador');

-- ---- scenarios ----
drop policy if exists "scenarios_select_policy" on public.scenarios;
create policy "scenarios_select_policy"
  on public.scenarios for select
  to authenticated
  using (
    status = 'activo'
    or public.current_user_role() in ('administrador', 'supervisor')
  );

drop policy if exists "scenarios_manage_admin" on public.scenarios;
create policy "scenarios_manage_admin"
  on public.scenarios for all
  to authenticated
  using (public.current_user_role() = 'administrador')
  with check (public.current_user_role() = 'administrador');

-- ---- calls ----
drop policy if exists "calls_select_policy" on public.calls;
create policy "calls_select_policy"
  on public.calls for select
  to authenticated
  using (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and (
        (team is not null and team = public.current_user_team())
        or exists (
          select 1 from public.profiles p
          where p.advisor_id = calls.advisor_id
            and p.team = public.current_user_team()
        )
      )
    )
  );

drop policy if exists "calls_manage_admin" on public.calls;
create policy "calls_manage_admin"
  on public.calls for all
  to authenticated
  using (public.current_user_role() = 'administrador')
  with check (public.current_user_role() = 'administrador');

-- ---- practice_sessions ----
drop policy if exists "practice_sessions_select_policy" on public.practice_sessions;
create policy "practice_sessions_select_policy"
  on public.practice_sessions for select
  to authenticated
  using (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and (
        (team is not null and team = public.current_user_team())
        or exists (
          select 1 from public.profiles p
          where p.advisor_id = practice_sessions.advisor_id
            and p.team = public.current_user_team()
        )
      )
    )
  );

drop policy if exists "practice_sessions_insert_policy" on public.practice_sessions;
create policy "practice_sessions_insert_policy"
  on public.practice_sessions for insert
  to authenticated
  with check (
    public.current_user_role() in ('administrador', 'supervisor')
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
  );

drop policy if exists "practice_sessions_update_policy" on public.practice_sessions;
create policy "practice_sessions_update_policy"
  on public.practice_sessions for update
  to authenticated
  using (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and team is not null
      and team = public.current_user_team()
    )
  )
  with check (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and team is not null
      and team = public.current_user_team()
    )
  );

drop policy if exists "practice_sessions_delete_admin" on public.practice_sessions;
create policy "practice_sessions_delete_admin"
  on public.practice_sessions for delete
  to authenticated
  using (public.current_user_role() = 'administrador');

-- ---- learning_paths ----
drop policy if exists "learning_paths_select_policy" on public.learning_paths;
create policy "learning_paths_select_policy"
  on public.learning_paths for select
  to authenticated
  using (
    is_active = true
    or public.current_user_role() in ('administrador', 'supervisor')
  );

drop policy if exists "learning_paths_manage_admin" on public.learning_paths;
create policy "learning_paths_manage_admin"
  on public.learning_paths for all
  to authenticated
  using (public.current_user_role() = 'administrador')
  with check (public.current_user_role() = 'administrador');

-- ---- learning_path_assignments ----
drop policy if exists "lp_assignments_select_policy" on public.learning_path_assignments;
create policy "lp_assignments_select_policy"
  on public.learning_path_assignments for select
  to authenticated
  using (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and (
        (team is not null and team = public.current_user_team())
        or exists (
          select 1 from public.profiles p
          where p.advisor_id = learning_path_assignments.advisor_id
            and p.team = public.current_user_team()
        )
      )
    )
  );

drop policy if exists "lp_assignments_insert_policy" on public.learning_path_assignments;
create policy "lp_assignments_insert_policy"
  on public.learning_path_assignments for insert
  to authenticated
  with check (
    public.current_user_role() = 'administrador'
    or (
      public.current_user_role() = 'supervisor'
      and (team is null or team = public.current_user_team())
    )
  );

drop policy if exists "lp_assignments_update_policy" on public.learning_path_assignments;
create policy "lp_assignments_update_policy"
  on public.learning_path_assignments for update
  to authenticated
  using (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and team = public.current_user_team()
    )
  )
  with check (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and team = public.current_user_team()
    )
  );

drop policy if exists "lp_assignments_delete_admin" on public.learning_path_assignments;
create policy "lp_assignments_delete_admin"
  on public.learning_path_assignments for delete
  to authenticated
  using (public.current_user_role() = 'administrador');

-- ---- certifications ----
drop policy if exists "certifications_select_policy" on public.certifications;
create policy "certifications_select_policy"
  on public.certifications for select
  to authenticated
  using (
    public.current_user_role() = 'administrador'
    or user_id = auth.uid()
    or advisor_id = public.current_user_advisor_id()
    or (
      public.current_user_role() = 'supervisor'
      and (
        (team is not null and team = public.current_user_team())
        or exists (
          select 1 from public.profiles p
          where p.advisor_id = certifications.advisor_id
            and p.team = public.current_user_team()
        )
      )
    )
  );

drop policy if exists "certifications_manage_admin" on public.certifications;
create policy "certifications_manage_admin"
  on public.certifications for all
  to authenticated
  using (public.current_user_role() = 'administrador')
  with check (public.current_user_role() = 'administrador');

-- ---- knowledge_documents ----
drop policy if exists "knowledge_docs_select_policy" on public.knowledge_documents;
create policy "knowledge_docs_select_policy"
  on public.knowledge_documents for select
  to authenticated
  using (
    public.current_user_role() in ('administrador', 'supervisor')
    or (
      is_active = true
      and storage_bucket in ('atc-manuals', 'atc-protocols')
    )
  );

drop policy if exists "knowledge_docs_manage_admin" on public.knowledge_documents;
create policy "knowledge_docs_manage_admin"
  on public.knowledge_documents for all
  to authenticated
  using (public.current_user_role() = 'administrador')
  with check (public.current_user_role() = 'administrador');

-- ============================================================================
-- 11. Storage Buckets & Policies
-- ============================================================================

insert into storage.buckets (id, name, public)
values
  ('atc-calls', 'atc-calls', false),
  ('atc-manuals', 'atc-manuals', false),
  ('atc-protocols', 'atc-protocols', false)
on conflict (id) do nothing;

drop policy if exists "storage_knowledge_select" on storage.objects;
create policy "storage_knowledge_select"
  on storage.objects for select
  to authenticated
  using (
    (
      bucket_id in ('atc-manuals', 'atc-protocols')
      and public.current_user_role() in ('asesor', 'supervisor', 'administrador')
    )
    or (
      bucket_id = 'atc-calls'
      and public.current_user_role() in ('supervisor', 'administrador')
    )
  );

drop policy if exists "storage_knowledge_manage_admin" on storage.objects;
create policy "storage_knowledge_manage_admin"
  on storage.objects for all
  to authenticated
  using (
    bucket_id in ('atc-calls', 'atc-manuals', 'atc-protocols')
    and public.current_user_role() = 'administrador'
  )
  with check (
    bucket_id in ('atc-calls', 'atc-manuals', 'atc-protocols')
    and public.current_user_role() = 'administrador'
  );
