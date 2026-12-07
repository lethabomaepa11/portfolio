create table if not exists public.portfolio_design (
	id integer primary key check (id = 1),
	draft jsonb,
	published jsonb,
	revision uuid not null default gen_random_uuid()
);
alter table public.portfolio_design enable row level security;
revoke all on table public.portfolio_design from public, anon, authenticated;
grant select, update on table public.portfolio_design to service_role;
insert into public.portfolio_design (id) values (1) on conflict (id) do nothing;
