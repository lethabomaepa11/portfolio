grant select on table public.career_highlights, public.blog_posts to anon, authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

grant select on table storage.objects to anon, authenticated;
grant all privileges on table storage.objects to service_role;
