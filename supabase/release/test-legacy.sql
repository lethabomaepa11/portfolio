-- Legacy dashboard history: blog and related features recorded, core tables exist.
insert into supabase_migrations.schema_migrations
values ('0001'), ('0002'), ('0003'), ('0004');
update storage.buckets set public = false, file_size_limit = 3145728 where id = 'files';
insert into public.info (id, headline, about, resume)
values (1, 'Legacy headline', 'Legacy about', 'https://example.invalid/current-resume.pdf');
alter table public.blog_comments add column approved boolean not null default false;
insert into public.blog_posts (id, title, slug, content) values (1, 'Fixture post', 'fixture', 'Fixture only');
insert into public.blog_comments (post_id, author_name, body) values (1, 'Fixture author', 'Pending moderation');
