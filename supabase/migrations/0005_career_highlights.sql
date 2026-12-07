create table if not exists public.career_highlights (
	id text primary key,
	category text not null check (category in ('experience', 'leadership', 'achievement')),
	title text not null,
	organization text not null default '',
	dates text not null,
	description text not null,
	proof text not null default '',
	sort_order integer not null default 100,
	featured boolean not null default false,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

alter table public.career_highlights enable row level security;

drop policy if exists "Career highlights are publicly readable" on public.career_highlights;
create policy "Career highlights are publicly readable"
	on public.career_highlights for select
	to anon, authenticated
	using (true);
