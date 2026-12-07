-- Simulate Supabase roles and the storage metadata needed by these migrations.
-- Only used by the disposable PostgreSQL fixtures.
do $$
begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select from pg_roles where rolname = 'service_role') then create role service_role; end if;
end $$;

create schema extensions;
create schema storage;
create schema supabase_migrations;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
create table storage.objects (id uuid primary key);
create table supabase_migrations.schema_migrations (version text primary key);
