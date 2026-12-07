alter table if exists public.blog_comments
	add column if not exists approved boolean not null default false;

update public.blog_comments set approved = true where approved = false;

create index if not exists idx_blog_comments_approved
	on public.blog_comments (approved);
