begin;

create table if not exists public.portfolio_profile_copy (
	id integer primary key check (id = 1),
	draft jsonb not null,
	published jsonb,
	revision uuid not null default gen_random_uuid()
);

alter table public.portfolio_profile_copy enable row level security;
revoke all on table public.portfolio_profile_copy from public, anon, authenticated;
grant select, update on table public.portfolio_profile_copy to service_role;

-- Preserve the legacy fields as a starting draft only. Never publish them on migration.
insert into public.portfolio_profile_copy (id, draft)
values (1, coalesce(
	(select jsonb_build_object('headline', coalesce(headline, ''), 'about', coalesce(about, ''))
	 from public.info where id = 1),
	jsonb_build_object('headline', '', 'about', '')
))
on conflict (id) do nothing;

commit;
