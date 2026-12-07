do $$
begin
  if not exists (select 1 from storage.buckets where id = 'files' and not public and file_size_limit = 3145728)
    or not exists (select 1 from public.info where id = 1 and resume = 'https://example.invalid/current-resume.pdf')
    or not exists (select 1 from public.portfolio_profile_copy
      where id = 1 and draft->>'headline' = 'Legacy headline' and published is null)
    or exists (select 1 from public.blog_comments where approved) then
    raise exception 'Legacy bucket configuration, resume, private draft, or moderation state changed';
  end if;
end $$;
