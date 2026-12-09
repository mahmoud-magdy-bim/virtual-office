-- Nakheel Studio — phase 1 schema: real accounts, roles, invites, and the app data store.
-- Applied to project ggxstcmxgauphypjrzmy (nakheel-office). Idempotent: safe to re-run.

create extension if not exists pgcrypto;

-- ---------- retire the first draft tables (they were empty and never used by the app) ----------
drop table if exists public.deliverables cascade;
drop table if exists public.project_members cascade;
drop table if exists public.tasks cascade;
drop table if exists public.projects cascade;
drop table if exists public.clients cascade;
drop table if exists public.employees cascade;
drop table if exists public.departments cascade;
drop table if exists public.activity_log cascade;

-- ---------- profiles: one row per real user, role decides what they can do ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'pending',
  employee_id text,
  project_ids text[] not null default '{}',
  active boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists project_ids text[] not null default '{}';
alter table public.profiles add column if not exists employee_id text;
alter table public.profiles add column if not exists active boolean not null default false;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('owner','pm','dept_manager','engineer','client','pending'));

-- ---------- invites: an email plus the role it will get on sign-up ----------
create table if not exists public.invites (
  email text primary key,
  full_name text,
  role text not null default 'engineer' check (role in ('owner','pm','dept_manager','engineer','client')),
  employee_id text,
  project_ids text[] not null default '{}',
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);

-- ---------- role helpers ----------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid() and active), 'anon');
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('owner','pm','dept_manager','engineer');
$$;

create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('owner','pm');
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() = 'owner';
$$;

-- projects a client account is allowed to see (security definer: reads bypass RLS, no recursion)
create or replace function public.my_project_ids() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce((select project_ids from public.profiles where id = auth.uid() and active), '{}');
$$;

-- ---------- new user: take the role from their invite, otherwise stay pending ----------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv public.invites;
begin
  select * into inv from public.invites where lower(email) = lower(new.email);
  if found then
    insert into public.profiles (id, email, full_name, role, employee_id, project_ids, active)
    values (new.id, new.email,
            coalesce(inv.full_name, new.raw_user_meta_data->>'full_name', new.email),
            inv.role, inv.employee_id, inv.project_ids, true)
    on conflict (id) do update
      set role = excluded.role, employee_id = excluded.employee_id,
          project_ids = excluded.project_ids, active = true,
          full_name = coalesce(excluded.full_name, public.profiles.full_name);
    update public.invites set accepted_at = now() where lower(email) = lower(new.email);
  else
    insert into public.profiles (id, email, full_name, role, active)
    values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'pending', false)
    on conflict (id) do nothing;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- the app data store: one row per record, JSON kept exactly as the app holds it ----------
create table if not exists public.entities (
  kind text not null,
  id text not null,
  project_id text,
  dept_id text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (kind, id)
);
create index if not exists entities_kind_idx on public.entities(kind);
create index if not exists entities_project_idx on public.entities(project_id);

-- ---------- activity log ----------
create table if not exists public.activity_log (
  id bigserial primary key,
  actor uuid default auth.uid(),
  actor_name text,
  action text not null,
  detail text,
  at timestamptz not null default now()
);
create index if not exists activity_at_idx on public.activity_log(at desc);

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.invites enable row level security;
alter table public.entities enable row level security;
alter table public.activity_log enable row level security;

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select
  using (id = auth.uid() or public.is_manager());

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update
  using (id = auth.uid() or public.is_owner())
  with check (id = auth.uid() or public.is_owner());

drop policy if exists profiles_owner_all on public.profiles;
create policy profiles_owner_all on public.profiles for all
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists invites_manager on public.invites;
create policy invites_manager on public.invites for all
  using (public.is_manager()) with check (public.is_manager());

-- read: managers everything, staff everything except CRM and decisions, a client only their projects
drop policy if exists entities_read on public.entities;
create policy entities_read on public.entities for select
  using (
    case
      when public.is_manager() then true
      when public.is_staff() then kind not in ('crm','decisions')
      when public.my_role() = 'client' then
        (kind = 'projects' and id = any(public.my_project_ids()))
        or (kind in ('files','drawings') and project_id = any(public.my_project_ids()))
        or kind = 'company'
      else false
    end
  );

drop policy if exists entities_write_manager on public.entities;
create policy entities_write_manager on public.entities for all
  using (public.is_manager()) with check (public.is_manager());

drop policy if exists entities_write_staff on public.entities;
create policy entities_write_staff on public.entities for all
  using (public.is_staff() and kind in ('tasks','drawings','files','bim_models','bim_clashes','bim_reviews','bim_deliverables','bim_issues'))
  with check (public.is_staff() and kind in ('tasks','drawings','files','bim_models','bim_clashes','bim_reviews','bim_deliverables','bim_issues'));

drop policy if exists entities_write_dm on public.entities;
create policy entities_write_dm on public.entities for all
  using (public.my_role() = 'dept_manager' and kind in ('meetings'))
  with check (public.my_role() = 'dept_manager' and kind in ('meetings'));

drop policy if exists activity_read on public.activity_log;
create policy activity_read on public.activity_log for select using (public.is_staff());

drop policy if exists activity_insert on public.activity_log;
create policy activity_insert on public.activity_log for insert
  with check (auth.uid() is not null and public.is_staff());

-- ---------- grants: signed-in users only, anon gets nothing ----------
grant usage on schema public to anon, authenticated;
revoke all on public.entities from anon;
revoke all on public.profiles from anon;
revoke all on public.invites from anon;
revoke all on public.activity_log from anon;
grant select, insert, update, delete on public.entities to authenticated;
grant select, insert, update, delete on public.invites to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.activity_log to authenticated;
grant usage, select on sequence public.activity_log_id_seq to authenticated;

-- ---------- keep updated_at honest ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists entities_touch on public.entities;
create trigger entities_touch before update on public.entities
for each row execute function public.touch_updated_at();
