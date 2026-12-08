-- ============================================================================
-- 0004_academy_and_exam_assignments.sql
-- RFC-0046: Segregación por academia (academia_principal, academias_habilitadas)
--           y asignaciones de Modo Examen controladas por Admin/Supervisor
-- ============================================================================

alter table public.users
  add column if not exists academia_principal text not null default 'atc'
    check (academia_principal in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'at')),
  add column if not exists academias_habilitadas text[] not null default array['atc']::text[];

create index if not exists idx_users_academia_principal on public.users(academia_principal);

create table if not exists public.exam_assignments (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  correo text not null,
  academy text not null
    check (academy in ('comercial', 'atc', 'fidelizaciones', 'reclamos', 'at')),
  title text not null,
  scenario_id text,
  persona_id text,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  assigned_by uuid references auth.users(id) on delete set null,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_exam_assignments_auth_user on public.exam_assignments(auth_user_id, status);
create index if not exists idx_exam_assignments_academy on public.exam_assignments(academy, status);

drop trigger if exists trg_exam_assignments_updated_at on public.exam_assignments;
create trigger trg_exam_assignments_updated_at
  before update on public.exam_assignments
  for each row execute function public.set_updated_at();

alter table public.exam_assignments enable row level security;

drop policy if exists "exam_assignments_select_policy" on public.exam_assignments;
create policy "exam_assignments_select_policy"
  on public.exam_assignments for select
  to authenticated
  using (
    auth_user_id = auth.uid()
    or public.current_corporate_role() in ('Administrador', 'Supervisor')
  );

drop policy if exists "exam_assignments_manage_policy" on public.exam_assignments;
create policy "exam_assignments_manage_policy"
  on public.exam_assignments for all
  to authenticated
  using (public.current_corporate_role() in ('Administrador', 'Supervisor'))
  with check (public.current_corporate_role() in ('Administrador', 'Supervisor'));
