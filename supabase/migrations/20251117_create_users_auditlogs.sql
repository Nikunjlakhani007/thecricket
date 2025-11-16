-- Create users table and audit logs for administrative events
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text unique,
  supabase_uid text unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- audit logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_supabase_uid text,
  event text,
  details jsonb,
  created_at timestamptz default now()
);
-- Create users and audit_logs
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  supabase_uid uuid unique,
  name text,
  email text,
  created_at timestamptz default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  action text not null,
  details jsonb,
  created_at timestamptz default now()
);

-- Policies: only allow users to select and insert into their own audit logs
alter table public.audit_logs enable row level security;
create policy "allow_insert_audit_by_user" on public.audit_logs for insert
  with check (auth.uid()::text = user_id::text OR auth.role() = 'service_role');
create policy "allow_select_audit_by_user" on public.audit_logs for select
  using (auth.uid()::text = user_id::text OR auth.role() = 'service_role');
