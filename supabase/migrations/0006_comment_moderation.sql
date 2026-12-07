-- Keep existing moderation decisions if this column already exists.
-- When adding moderation to the legacy schema, preserve previously public comments.
do $$
begin
	if to_regclass('public.blog_comments') is not null and not exists (
		select 1 from information_schema.columns
		where table_schema = 'public' and table_name = 'blog_comments' and column_name = 'approved'
	) then
		alter table public.blog_comments add column approved boolean not null default false;
		update public.blog_comments set approved = true;
	end if;
end $$;

create index if not exists idx_blog_comments_approved
	on public.blog_comments (approved);
