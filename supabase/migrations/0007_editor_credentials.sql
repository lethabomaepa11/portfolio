create extension if not exists pgcrypto with schema extensions;

create or replace function public.verify_editor_key(p_candidate text)
returns boolean
language sql
security definer
set search_path = ''
as $$
	select exists (
		select 1
		from public.p as credentials
		where credentials.id::text = p_candidate
			or coalesce(to_jsonb(credentials.keys), '[]'::jsonb) ? p_candidate
	);
$$;

create or replace function public.verify_editor_session(p_session_hash text)
returns boolean
language sql
security definer
set search_path = ''
as $$
	select exists (
		select 1
		from public.p as credentials
		where encode(extensions.digest(credentials.id::text, 'sha256'), 'hex') = p_session_hash
			or exists (
				select 1
				from jsonb_array_elements_text(
					coalesce(to_jsonb(credentials.keys), '[]'::jsonb)
				) as item(value)
				where encode(extensions.digest(item.value, 'sha256'), 'hex') = p_session_hash
			)
	);
$$;

revoke all on function public.verify_editor_key(text) from public;
revoke all on function public.verify_editor_session(text) from public;
grant execute on function public.verify_editor_key(text) to anon, authenticated;
grant execute on function public.verify_editor_session(text) to anon, authenticated;

alter table public.p enable row level security;
revoke all on table public.p from anon, authenticated;
