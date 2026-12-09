-- Nakheel Studio — phase 1 schema (accounts, projects, tasks, client-approved files)
-- Applied to project ggxstcmxgauphypjrzmy (nakheel-office). Idempotent.

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'employee' check (role in ('owner','manager','employee','client')),
  employee_id text,
  client_id text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid() and active), 'anon');
$$;

create or replace function public.my_client_id() returns text
language sql stable security definer set search_path = public as $$
  select client_id from public.profiles where id = auth.uid() and active;
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('owner','manager','employee');
$$;

create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('owner','manager');
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'employee')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- company data ----------
create table if not exists public.departments (
  id text primary key,
  name_ar text not null,
  name_en text,
  color text,
  room text
);

create table if not exists public.employees (
  id text primary key,
  name text not null,
  title_ar text,
  title_en text,
  dept_id text references public.departments(id) on delete set null,
  status text default 'active',
  email text,
  profile_id uuid references public.profiles(id) on delete set null
);

create table if not exists public.clients (
  id text primary key,
  name text not null,
  contact_email text,
  phone text
);

create table if not exists public.projects (
  id text primary key,
  code text,
  name_ar text,
  name_en text,
  client_id text references public.clients(id) on delete set null,
  status text default 'active',
  start_date date,
  deadline date,
  progress int default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id text references public.projects(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  role_in_project text default 'member',
  primary key (project_id, profile_id)
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  project_id text references public.projects(id) on delete cascade,
  dept_id text references public.departments(id) on delete set null,
  assignee_id text references public.employees(id) on delete set null,
  reviewer_id text references public.employees(id) on delete set null,
  start_date date,
  deadline date,
  priority text default 'normal',
  status text default 'new',
  deliverable text,
  notes text,
  updated_at timestamptz not null default now()
);

-- deliverables: drawings and files; only approved rows reach a client
create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id text references public.projects(id) on delete cascade,
  task_id text references public.tasks(id) on delete set null,
  code text,
  title_ar text,
  title_en text,
  status text not null default 'draft' check (status in ('draft','review','approved','rejected')),
  file_path text,
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id bigserial primary key,
  actor uuid references public.profiles(id),
  action text not null,
  entity text,
  entity_id text,
  detail jsonb,
  at timestamptz not null default now()
);

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.employees enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.deliverables enable row level security;
alter table public.activity_log enable row level security;

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select
  using (id = auth.uid() or public.is_manager());

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update
  using (id = auth.uid() or public.my_role() = 'owner')
  with check (id = auth.uid() or public.my_role() = 'owner');

drop policy if exists profiles_owner_all on public.profiles;
create policy profiles_owner_all on public.profiles for all
  using (public.my_role() = 'owner') with check (public.my_role() = 'owner');

drop policy if exists departments_staff_read on public.departments;
create policy departments_staff_read on public.departments for select using (public.is_staff());

drop policy if exists departments_manager_write on public.departments;
create policy departments_manager_write on public.departments for all
  using (public.is_manager()) with check (public.is_manager());

drop policy if exists employees_staff_read on public.employees;
create policy employees_staff_read on public.employees for select using (public.is_staff());

drop policy if exists employees_manager_write on public.employees;
create policy employees_manager_write on public.employees for all
  using (public.is_manager()) with check (public.is_manager());

drop policy if exists clients_staff_read on public.clients;
create policy clients_staff_read on public.clients for select
  using (public.is_manager() or (public.my_role() = 'client' and id = public.my_client_id()));

drop policy if exists clients_manager_write on public.clients;
create policy clients_manager_write on public.clients for all
  using (public.is_manager()) with check (public.is_manager());

-- projects: staff see all, a client sees only their own
drop policy if exists projects_read on public.projects;
create policy projects_read on public.projects for select
  using (public.is_staff() or (public.my_role() = 'client' and client_id = public.my_client_id()));

drop policy if exists projects_manager_write on public.projects;
create policy projects_manager_write on public.projects for all
  using (public.is_manager()) with check (public.is_manager());

drop policy if exists project_members_read on public.project_members;
create policy project_members_read on public.project_members for select using (public.is_staff());

drop policy if exists project_members_manager_write on public.project_members;
create policy project_members_manager_write on public.project_members for all
  using (public.is_manager()) with check (public.is_manager());

-- tasks: staff only, never a client
drop policy if exists tasks_staff_read on public.tasks;
create policy tasks_staff_read on public.tasks for select using (public.is_staff());

drop policy if exists tasks_staff_write on public.tasks;
create policy tasks_staff_write on public.tasks for all
  using (public.is_staff()) with check (public.is_staff());

-- deliverables: staff see all; a client sees only approved rows of their own project
drop policy if exists deliverables_read on public.deliverables;
create policy deliverables_read on public.deliverables for select
  using (
    public.is_staff()
    or (public.my_role() = 'client' and status = 'approved' and exists (
      select 1 from public.projects p
      where p.id = deliverables.project_id and p.client_id = public.my_client_id()
    ))
  );

drop policy if exists deliverables_manager_write on public.deliverables;
create policy deliverables_manager_write on public.deliverables for all
  using (public.is_manager()) with check (public.is_manager());

drop policy if exists deliverables_employee_insert on public.deliverables;
create policy deliverables_employee_insert on public.deliverables for insert
  with check (public.is_staff() and status in ('draft','review'));

drop policy if exists activity_read on public.activity_log;
create policy activity_read on public.activity_log for select using (public.is_staff());

drop policy if exists activity_insert on public.activity_log;
create policy activity_insert on public.activity_log for insert with check (auth.uid() is not null);

-- ---------- keep updated_at honest ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists tasks_touch on public.tasks;
create trigger tasks_touch before update on public.tasks
for each row execute function public.touch_updated_at();
