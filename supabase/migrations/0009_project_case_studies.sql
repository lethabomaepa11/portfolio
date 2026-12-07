alter table public.projects
	add column if not exists project_type text not null default 'Personal project',
	add column if not exists status text not null default 'Project',
	add column if not exists summary text not null default '',
	add column if not exists problem text not null default '',
	add column if not exists solution text not null default '',
	add column if not exists contributions text[] not null default '{}',
	add column if not exists decisions text[] not null default '{}',
	add column if not exists features text[] not null default '{}',
	add column if not exists sort_order integer not null default 100,
	add column if not exists featured boolean not null default true,
	add column if not exists confidential boolean not null default false,
	add column if not exists visibility_note text not null default '';

create index if not exists projects_featured_sort_order_idx
	on public.projects (featured, sort_order);
